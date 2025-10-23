"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Cookies from "js-cookie";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

import { useAuth } from "@/context/AuthContext";
import { Address } from "@/types/Address";
import { ApplyVoucherResponse } from "@/types/Voucher";

import { getCustomerIdFromToken } from "@/api/customers";
import { getAddresses } from "@/api/addresses";
import { createOrderAPI } from "@/api/orders";
import { createPaymentIntentAPI } from "@/api/payments";
import { applyVoucherAPI } from "@/api/vouchers";

import Breadcrumb from "@/app/components/layout/user/Breadcrumb";
import AddEditAddressModal from "@/app/user/me/AddEditAddressModal";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import { Button, CircularProgress, Alert, Box, FormControlLabel, Typography, RadioGroup, Radio, IconButton, Snackbar, TextField } from "@mui/material";


const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "");

interface OrderItemDisplay {
    id: string;
    name: string;
    image: string;
    quantity: number;
    price: number;
}

const CheckoutForm = ({ onReady, onSubmit }: any) => {
    const stripe = useStripe();
    const elements = useElements();
    useEffect(() => {
        if (stripe && elements) {
            onReady({ stripe, elements });
        }
    }, [stripe, elements, onReady]);

    return <PaymentElement id="payment-element" />;
};


export default function OrderPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [stripeObj, setStripeObj] = useState<{ stripe: any, elements: any } | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    const [orderItems, setOrderItems] = useState<OrderItemDisplay[]>([]);
    const [clientSecret, setClientSecret] = useState("");
    const [loading, setLoading] = useState(true);

    const [addressLoading, setAddressLoading] = useState(true);
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
    const [addressError, setAddressError] = useState<string | null>(null);
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const [openModal, setOpenModal] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: "" });

    const [voucherInput, setVoucherInput] = useState("");
    const [appliedVoucher, setAppliedVoucher] = useState<ApplyVoucherResponse | null>(null);
    const [voucherError, setVoucherError] = useState<string | null>(null);
    const [isApplyingVoucher, setIsApplyingVoucher] = useState(false);

    const fetchAddresses = async () => {
        const token = Cookies.get("token");
        if (!token) {
            setAddressError("Vui lòng đăng nhập để xem địa chỉ.");
            setAddressLoading(false);
            return;
        }
        setAddressLoading(true);
        try {
            const data = await getAddresses(token);
            setAddresses(data);
            if (!selectedAddressId) { // Chỉ tự động chọn nếu chưa có địa chỉ nào được chọn
                const defaultAddress = data.find(addr => addr.isDefault);
                if (defaultAddress) {
                    setSelectedAddressId(defaultAddress._id);
                } else if (data.length > 0) {
                    setSelectedAddressId(data[0]._id);
                }
            }
        } catch (err) {
            console.error("Lỗi khi tải địa chỉ:", err);
            setAddressError("Không thể tải danh sách địa chỉ.");
        } finally {
            setAddressLoading(false);
        }
    };

    useEffect(() => {
        const itemsJson = sessionStorage.getItem('selectedCartItems');
        if (!itemsJson) {
            router.push('/cart');
            return;
        }
        const parsedItems = JSON.parse(itemsJson);
        setOrderItems(parsedItems);
        fetchAddresses();
    }, [router]);

    const handleOpenAdd = () => {
        setEditingAddress(null);
        setOpenModal(true);
    };
    const handleOpenEdit = (address: Address) => {
        setEditingAddress(address);
        setOpenModal(true);
    };
    const handleSuccess = () => {
        fetchAddresses();
        setSnackbar({ open: true, message: editingAddress ? "Cập nhật địa chỉ thành công." : "Thêm địa chỉ mới thành công." });
    };
    const handleAddressSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedAddressId(event.target.value);
    };

    const { subtotal, shipping, total, discount } = useMemo(() => {
        const sub = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const ship = sub > 0 ? 20000 : 0;
        const disc = appliedVoucher?.discount || 0;
        const finalTotal = Math.max(sub + ship - disc, 0); // Đảm bảo total không âm
        return { subtotal: sub, shipping: ship, total: finalTotal, discount: disc };
    }, [orderItems, appliedVoucher]);

    useEffect(() => {
        if (orderItems.length > 0) {
            setMessage(null); // Xóa lỗi thanh toán cũ (nếu có)

            const itemsPayload = orderItems.map((item: any) => ({ id: item.id, quantity: item.quantity }));

            createPaymentIntentAPI(itemsPayload, appliedVoucher?.voucherCode)
                .then(data => {
                    setClientSecret(data.clientSecret);
                })
                .catch(err => {
                    console.error("Lỗi khi tạo Payment Intent:", err);
                    setMessage("Lỗi khi tạo phiên thanh toán. Vui lòng thử lại.");
                    if (appliedVoucher) {
                        setVoucherError("Voucher không hợp lệ hoặc đã hết hạn. Đã tự động gỡ.");
                        setAppliedVoucher(null);
                        setVoucherInput("");
                    }
                })
                .finally(() => {

                    setLoading(false); // Đánh dấu trang load xong
                });
        }
    }, [orderItems, appliedVoucher]); // Phụ thuộc vào `appliedVoucher`


    // ✅ HÀM ÁP DỤNG VOUCHER
    const handleApplyVoucher = async () => {
        if (!voucherInput) return;
        setIsApplyingVoucher(true);
        setVoucherError(null);
        try {
            // Tổng tiền trc khi giảm = subtotal + shipping
            const orderAmount = subtotal + shipping;
            const data = await applyVoucherAPI(voucherInput, orderAmount);
            setAppliedVoucher(data);
            setSnackbar({ open: true, message: "Áp dụng voucher thành công!" });
        } catch (err: any) {
            setVoucherError(err.message || "Lỗi không xác định.");
            setAppliedVoucher(null);
        } finally {
            setIsApplyingVoucher(false);
        }
    };

    // ✅ HÀM GỠ VOUCHER
    const handleRemoveVoucher = () => {
        setAppliedVoucher(null);
        setVoucherInput("");
        setVoucherError(null);
        setSnackbar({ open: true, message: "Đã gỡ voucher." });
    };

    if (loading || orderItems.length === 0) {
        return <div className="container mx-auto flex justify-center items-center h-96"><CircularProgress sx={{ color: "#C26C85" }} /></div>;
    }

    const handlePaymentSubmit = async () => {
        if (!stripeObj || !stripeObj.stripe || !stripeObj.elements) {
            setMessage("Hệ thống thanh toán chưa sẵn sàng, vui lòng thử lại sau.");
            return;
        }
        if (!selectedAddressId) {
            setMessage("Vui lòng chọn địa chỉ nhận hàng.");
            return;
        }

        setIsProcessing(true);
        const { stripe, elements } = stripeObj;

        const { error, paymentIntent } = await stripe.confirmPayment({
            elements,
            confirmParams: {},
            redirect: "if_required",
        });

        if (error) {
            setMessage(error.message || "Đã xảy ra lỗi không mong muốn.");
            setIsProcessing(false);
            return;
        }

        if (paymentIntent && paymentIntent.status === "succeeded") {
            setMessage("Thanh toán thành công! Đang tạo đơn hàng...");

            try {
                const token = Cookies.get("token");
                if (!token || !user) throw new Error("Vui lòng đăng nhập lại.");
                const customerId = await getCustomerIdFromToken(token);

                const order = await createOrderAPI({
                    customerId,
                    items: orderItems,
                    shippingAddressId: selectedAddressId,
                    paymentIntentId: paymentIntent.id,
                    voucherId: appliedVoucher?.voucherId, // Gửi ID của voucher
                    discountAmount: appliedVoucher?.discount,
                });

                sessionStorage.removeItem("selectedCartItems");
                window.dispatchEvent(new CustomEvent("cartUpdated"));
                router.push(`/order/success?order_id=${order._id}`);
            } catch (err: any) {
                setMessage(err.message || "Lỗi khi tạo đơn hàng.");
            } finally {
                setIsProcessing(false);
            }
        } else {
            setMessage("Thanh toán không thành công. Vui lòng thử lại.");
            setIsProcessing(false);
        }
    };

    return (
        <div className="container mx-auto px-10 text-gray-800">
            <Breadcrumb items={[{ name: "Giỏ hàng", href: "/cart" }, { name: "Đặt hàng", href: "/order" }]} />

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 py-5">
                {/* LEFT - THÔNG TIN GIAO HÀNG & THANH TOÁN */}
                <div className="lg:col-span-3 space-y-8">
                    { /* ĐỊA CHỈ GIAO HÀNG */}
                    <div className="p-6 rounded-lg shadow-sm">
                        <div className="flex justify-between items-start mb-2">
                            <h2 className="text-xl font-semibold mb-4">Địa chỉ nhận hàng</h2>
                            <Button
                                variant="outlined"
                                startIcon={<AddIcon />}
                                onClick={handleOpenAdd}
                                sx={{ color: '#C26C85', borderColor: '#C26C85', '&:hover': { borderColor: '#C26C85', backgroundColor: '#FFF0F5' } }}
                            >
                                Thêm địa chỉ mới
                            </Button>
                        </div>
                        <RadioGroup value={selectedAddressId || ""} onChange={handleAddressSelect}>
                            {addressError ? (
                                <Alert severity="error">{addressError}</Alert>
                            ) : addresses.length > 0 ? (
                                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                                    {addresses.map((addr) => (
                                        <div
                                            key={addr._id}
                                            onMouseEnter={() => setHoveredId(addr._id)}
                                            onMouseLeave={() => setHoveredId(null)}
                                            className="relative"
                                        >
                                            <FormControlLabel
                                                value={addr._id}
                                                control={<Radio sx={{ transform: "scale(0.8)", '&.Mui-checked': { color: '#C26C85' } }} />}
                                                label={
                                                    <Box sx={{ flexGrow: 1 }}>
                                                        <Typography variant="body1" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                                                            {addr.fullName}
                                                            {addr.isDefault && (
                                                                <span className="text-xs font-medium text-white ml-2 px-2 py-0.5 bg-dark-pink rounded-full">Mặc định</span>
                                                            )}
                                                        </Typography>
                                                        <Typography variant="body2" color="textSecondary"><strong>Số điện thoại:</strong> {addr.phone}</Typography>
                                                        <Typography variant="body2" color="textSecondary">
                                                            <strong>Địa chỉ:</strong>
                                                            {`${addr.street}, ${addr.ward}, ${addr.city}`}
                                                        </Typography>
                                                    </Box>
                                                }
                                                sx={{
                                                    width: '100%', border: 1,
                                                    borderColor: selectedAddressId === addr._id ? '#C26C85' : 'grey.300',
                                                    borderRadius: '8px',
                                                    m: 0, px: 1.5, py: 1, pl: 0,
                                                    '&:hover': { borderColor: 'grey.500' },
                                                    alignItems: 'flex-start',
                                                }}
                                            />
                                            {hoveredId === addr._id && (
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleOpenEdit(addr)}
                                                    sx={{
                                                        position: 'absolute', top: 12, right: 12,
                                                        color: 'grey.600',
                                                        backgroundColor: 'rgba(255, 255, 255, 0.7)',
                                                        '&:hover': { backgroundColor: 'rgba(240, 240, 240, 1)' }
                                                    }}
                                                >
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            )}
                                        </div>
                                    ))}
                                </Box>
                            ) : (
                                <Typography>Bạn chưa có địa chỉ nào. Vui lòng thêm địa chỉ mới.</Typography>
                            )}
                        </RadioGroup>

                    </div>

                    <div className="mt-5 p-6 rounded-lg shadow-sm">
                        <h2 className="text-xl font-semibold mb-4">Mã giảm giá</h2>
                        <div className="flex gap-2">
                            <TextField
                                fullWidth
                                variant="outlined"
                                size="small"
                                placeholder="Nhập mã voucher..."
                                value={voucherInput}
                                onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                                disabled={!!appliedVoucher || isApplyingVoucher}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '8px',
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                            borderColor: '#C26C85',
                                        },
                                    },
                                }}
                            />
                            {appliedVoucher ? (
                                <Button
                                    variant="outlined"
                                    onClick={handleRemoveVoucher}
                                    sx={{
                                        color: '#C26C85', borderColor: '#C26C85', borderRadius: "8px", flexShrink: 0,
                                        '&:hover': { borderColor: '#C26C85', backgroundColor: '#FFF0F5' }
                                    }}
                                >
                                    Gỡ
                                </Button>
                            ) : (
                                <Button
                                    variant="contained"
                                    onClick={handleApplyVoucher}
                                    disabled={isApplyingVoucher || !voucherInput}
                                    sx={{
                                        bgcolor: "#C26C85",
                                        borderRadius: "8px",
                                        flexShrink: 0,
                                        "&:hover": { bgcolor: "#FDA4AF" },
                                        '&:disabled': { bgcolor: '#e0e0e0' }
                                    }}
                                >
                                    {isApplyingVoucher ? <CircularProgress size={24} color="inherit" /> : "Áp dụng"}
                                </Button>
                            )}
                        </div>
                        {voucherError && <Alert severity="error" sx={{ mt: 2 }}>{voucherError}</Alert>}
                    </div>

                    {/* THANH TOÁN */}
                    <div className="p-6 rounded-lg shadow-sm">
                        <h2 className="text-xl font-semibold mb-4">Thanh toán</h2>
                        <p className="text-sm text-gray-600 mb-4">
                            An toàn và bảo mật. Thanh toán qua thẻ tín dụng/ghi nợ.
                        </p>
                        {clientSecret && (
                            <Elements
                                options={{ clientSecret, appearance: { theme: "stripe" } }}
                                stripe={stripePromise}
                            >
                                <CheckoutForm onReady={setStripeObj} />
                            </Elements>
                        )}
                        {message && <Alert severity="error" sx={{ mt: 2 }}>{message}</Alert>}
                    </div>

                </div>

                {/* RIGHT - THÔNG TIN ĐƠN HÀNG */}
                <div className="lg:col-span-2">
                    <div className="p-6 rounded-lg shadow-sm sticky top-24">
                        <div className="flex justify-between items-start mb-4 border-b pb-2 border-gray-300">
                            <h2 className="text-xl font-semibold ">Thông tin đơn hàng</h2>
                            <IconButton
                                size="small"
                                onClick={() => router.push('/cart')}
                                sx={{
                                    color: 'grey.600',
                                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                                    '&:hover': { backgroundColor: 'rgba(240, 240, 240, 1)' }
                                }}
                            >
                                <EditIcon fontSize="small" />
                            </IconButton>
                        </div>

                        <div className="space-y-3 overflow-y-auto pr-2">
                            {orderItems.map(item => (
                                <div key={item.id} className="flex items-center gap-4">
                                    <Image src={item.image} alt={item.name} width={64} height={64} className="rounded-md object-cover" />
                                    <div className="flex-grow">
                                        <p className="font-medium line-clamp-1">{item.name}</p>
                                        <p className="text-sm text-gray-500">Số lượng: {item.quantity}</p>
                                    </div>
                                    <p className="font-semibold">{(item.price * item.quantity).toLocaleString("vi-VN")} VND</p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-300 space-y-2">
                            <div className="flex justify-between"><span>Tạm tính</span><span className="font-semibold">{subtotal.toLocaleString("vi-VN")} VND</span></div>
                            <div className="flex justify-between"><span>Phí vận chuyển</span>{shipping.toLocaleString("vi-VN")} VND</div>
                            {discount > 0 && (
                                <div className="flex justify-between">
                                    <div className="flex gap-2">
                                        <span>Mã giảm giá</span>
                                        <p className="bg-dark-pink text-white rounded-full px-2 py-1 text-xs justify-center">{appliedVoucher?.voucherCode}</p>
                                    </div>

                                    <span className="text-dark-pink">-{discount.toLocaleString("vi-VN")} VND</span>
                                </div>
                            )}
                            <div>
                                <div className="flex justify-between font-semibold mt-3 pt-4 border-t border-gray-300"><span>Thành tiền</span><span className="text-lg text-dark-pink">{total.toLocaleString("vi-VN")} VND</span></div>
                                <p className="text-xs font-medium text-gray-500 text-right">(Đã bao gồm VAT)</p>
                            </div>
                        </div>
                        <Button
                            fullWidth
                            variant="contained"
                            disabled={isProcessing || !stripeObj || !selectedAddressId}
                            onClick={handlePaymentSubmit}
                            sx={{
                                mt: 3, py: 1.5,
                                backgroundColor: "#C26C85", borderRadius: '12px',
                                "&:hover": { backgroundColor: "#FDA4AF" },
                                '&:disabled': { backgroundColor: '#e0e0e0' }
                            }}
                        >
                            {isProcessing ? (
                                <CircularProgress size={24} sx={{ color: "white" }} />
                            ) : (
                                `Thanh toán`
                            )}
                        </Button>

                    </div>

                </div>
            </div>
            <AddEditAddressModal
                open={openModal}
                onClose={() => setOpenModal(false)}
                onSuccess={handleSuccess}
                editingAddress={editingAddress}
            />
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ open: false, message: "" })}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert onClose={() => setSnackbar({ open: false, message: "" })} severity="success" sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div>
    );
}
