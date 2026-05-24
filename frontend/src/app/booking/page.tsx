"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { loadStripe, Stripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

import { useAuth } from "@/context/AuthContext";
import { EventSeat } from "@/types/EventSeat";
import { Zone } from "@/types/Zone";
import { Seat } from "@/types/Seat";

import { getCustomerIdFromToken } from "@/api/customers"; // Giả sử bạn có file này
import { createBookingAPI } from "@/api/bookings";
import { createBookingPaymentIntentAPI } from "@/api/payments";
import { fetchZonesByStageId } from "@/api/zones";
import { getEventById } from "@/api/events";

import Breadcrumb from "@/app/components/layout/user/Breadcrumb";

import { Button, CircularProgress, Alert, Box, Typography } from "@mui/material";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "");

const CheckoutForm = ({ onReady }: any) => {
    const stripe = useStripe();
    const elements = useElements();
    useEffect(() => {
        if (stripe && elements) {
            onReady({ stripe, elements });
        }
    }, [stripe, elements, onReady]);

    return <PaymentElement id="payment-element" />;
};

const findZone = (seatId: string, zones: Zone[]) => {
    return zones.find(z => z.seats.includes(seatId));
};

export default function BookingPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [stripeObj, setStripeObj] = useState<{ stripe: Stripe, elements: Elements } | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [messageType, setMessageType] = useState<"error" | "success" | "warning">("error");

    const [bookingItems, setBookingItems] = useState<EventSeat[]>([]);
    const [eventId, setEventId] = useState<string | null>(null);
    const [zones, setZones] = useState<Zone[]>([]);
    const [clientSecret, setClientSecret] = useState("");
    const [loading, setLoading] = useState(true);
    const [totalAmount, setTotalAmount] = useState<number | null>(null);

    useEffect(() => {
        const itemsJson = sessionStorage.getItem('selectedSeats');
        const eventIdJson = sessionStorage.getItem('bookingEventId');

        if (!itemsJson || !eventIdJson) {
            router.push('/events');
            return;
        }
        const parsedItems = JSON.parse(itemsJson);
        setBookingItems(parsedItems);
        setEventId(eventIdJson);
    }, [router]);
    useEffect(() => {
        if (eventId) {
            const loadZones = async () => {
                try {
                    // Lấy Event để biết StageID
                    const eventData = await getEventById(eventId);
                    const stageId = typeof eventData.stage === 'object' ? (eventData.stage as any)._id : eventData.stage;

                    if (stageId) {
                        const zonesData = await fetchZonesByStageId(stageId);
                        setZones(zonesData);
                    }
                } catch (error) {
                    console.error("Lỗi tải Zones:", error);
                }
            };
            loadZones();
        }
    }, [eventId]);
    useEffect(() => {
        if (bookingItems.length > 0) {
            setMessage(null);

            const seatIds = bookingItems.map((item: EventSeat) => item._id);

            createBookingPaymentIntentAPI(seatIds)
                .then(data => {
                    setClientSecret(data.clientSecret);
                    setTotalAmount(data.totalAmount); // Lấy tổng tiền từ API
                })
                .catch(err => {
                    console.error("Lỗi khi tạo Payment Intent (Booking):", err);
                    setMessage(err.message || "Lỗi khi tạo phiên thanh toán. Vé có thể đã được đặt.");
                    setMessageType("error");
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [bookingItems]);


    if (loading || bookingItems.length === 0) {
        return <div className="container mx-auto flex justify-center items-center h-96"><CircularProgress sx={{ color: "#C26C85" }} /></div>;
    }

    const handlePaymentSubmit = async () => {
        if (!stripeObj || !stripeObj.stripe || !stripeObj.elements) {
            setMessage("Hệ thống thanh toán chưa sẵn sàng.");
            setMessageType("warning");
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
            setMessageType("error");
            setIsProcessing(false);
            return;
        }

        if (paymentIntent && paymentIntent.status === "succeeded") {
            setMessage("Thanh toán thành công! Đang tạo đơn đặt vé...");
            setMessageType("success");
            try {
                const token = Cookies.get("token");
                if (!token || !user) throw new Error("Vui lòng đăng nhập lại.");
                const customerId = await getCustomerIdFromToken(token);

                const booking = await createBookingAPI({
                    customerId,
                    eventId: eventId!,
                    seatIds: bookingItems.map(s => s._id),
                    paymentIntentId: paymentIntent.id,
                });

                sessionStorage.removeItem("selectedSeats");
                sessionStorage.removeItem("bookingEventId");

                router.push(`/booking/success?booking_id=${booking._id}`);
            } catch (err: any) {
                setMessage(err.message || "Lỗi khi tạo đơn đặt vé.");
                setMessageType("error");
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
            <Breadcrumb items={[{ name: "Sự kiện", href: "/events" }, { name: "Đặt vé", href: "/booking" }]} />

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 py-5">
                {/* LEFT - THANH TOÁN */}
                <div className="lg:col-span-3 space-y-8">
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Thông tin thanh toán</h2>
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
                        {message && <Alert severity={messageType} sx={{ mt: 2 }}>{message}</Alert>}
                    </div>

                </div>

                {/* RIGHT - THÔNG TIN VÉ */}
                <div className="lg:col-span-2">
                    <div className="p-6 rounded-lg shadow-sm sticky top-24">
                        <h2 className="text-xl font-semibold mb-4 border-b pb-2 border-gray-300">Thông tin vé</h2>

                        <div className="space-y-3 overflow-y-auto pr-2">
                            <p>Bạn đang đặt <strong className="text-dark-pink">{bookingItems.length}</strong> vé.</p>
                            <ul className="list-disc pl-5 text-sm text-gray-700">
                                {bookingItems.map(item => {
                                    const seat = item.seat as Seat;
                                    const zone = findZone(seat._id, zones);
                                    return (
                                        <li key={item._id}>
                                            <div className="flex justify-between">
                                                <span>
                                                    {zone ? `[${zone.name}]` : '[N/A]'} {seat.seatNumber}
                                                </span>
                                                <span className="font-semibold">
                                                    {zone ? zone.price.toLocaleString("vi-VN") : "0"} VND
                                                </span>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-300 space-y-2">
                            <div className="flex justify-between font-semibold">
                                <span>Thành tiền</span>
                                <span className="text-lg text-dark-pink">
                                    {totalAmount ? totalAmount.toLocaleString("vi-VN") : "..."} VND
                                </span>
                            </div>
                        </div>

                        <Button
                            fullWidth
                            variant="contained"
                            disabled={isProcessing || !stripeObj || !totalAmount}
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
        </div>
    );
}