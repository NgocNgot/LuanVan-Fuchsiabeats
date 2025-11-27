module.exports = function orderEmailTemplate({ customerName, orderId, address, items, shippingFee, discountAmount, totalAmount }) {
    const formatCurrency = (amount) => amount.toLocaleString('vi-VN') + ' VND';
    const orderDate = new Date().toLocaleString('vi-VN', { hour12: false });

    const itemsHTML = items.map((item, index) => {
        const bgStyle = index % 2 !== 0 ? 'background-color: #f9f9f9;' : 'background-color: #ffffff;';

        return `
        <tr style="${bgStyle}">
            <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: left;">
                <div style="display: flex; align-items: center;">
                    <img src="${item.image}" width="60" height="60" style="border-radius: 4px; object-fit: cover; margin-right: 15px; border: 1px solid #ddd;">
                    <span style="font-size: 14px; font-weight: 500; color: #333;">${item.name}</span>
                </div>
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center; color: #555;">
                ${item.quantity}
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right; color: #555;">
                ${formatCurrency(item.price)}
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right; font-weight: bold; color: #333;">
                ${formatCurrency(item.price * item.quantity)}
            </td>
        </tr>
    `}).join("");

    // Template chính
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { margin: 0; padding: 0; background-color: #f4f4f4; font-family: Arial, sans-serif; }
            .container { max-width: 800px; margin: 0 auto; background-color: #ffffff; overflow: hidden; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
            .header { background-color: #C26C85; color: #ffffff; padding: 30px 20px; text-align: center; }
            .content { padding: 30px; }
            .section-title { color: #C26C85; border-bottom: 2px solid #eee; padding-bottom: 10px; margin-top: 30px; margin-bottom: 15px; font-size: 18px; font-weight: bold; }
            .info-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #ddd; }
            .info-table td { padding: 12px 15px; border-bottom: 1px solid #ddd; font-size: 14px; }
            .info-label { background-color: #f8f8f8; font-weight: bold; width: 35%; color: #555; }
            .info-value { color: #333; }
            .product-table { width: 100%; border-collapse: collapse; border: 1px solid #ddd;}
            .product-header { background-color: #f2f2f2; color: #333; font-weight: bold; font-size: 14px; }
            .product-header th { padding: 12px; text-align: left; border-bottom: 2px solid #C26C85; }
        </style>
    </head>
    <body>

    <div class="container">
        <div class="header">
            <h1 style="margin: 0; font-size: 26px; letter-spacing: 1px;">XÁC NHẬN ĐƠN HÀNG CỦA BẠN</h1>
            <p style="margin: 10px 0 0; opacity: 0.9; font-size: 16px;">Mã đơn hàng: #${String(orderId).slice(-6).toUpperCase()}</p>
        </div>

        <div class="content">
            
            <p style="font-size: 15px; line-height: 1.6; color: #444;">
                Kính gửi <strong>${customerName}</strong>,<br>
                Cảm ơn bạn đã tin tưởng và đặt hàng tại <strong>Fuchsia Beats</strong>! Đơn hàng của bạn đã được thanh toán thành công và sẽ sớm được xử lý trong thời gian ngắn nhất.
            </p>

            <h3 class="section-title">Thông tin đơn hàng</h3>
            <table class="info-table">
                <tr>
                    <td class="info-label">Mã Đơn Hàng:</td>
                    <td class="info-value">#${String(orderId).slice(-6).toUpperCase()}</td>
                </tr>
                <tr>
                    <td class="info-label">Ngày Đặt Hàng:</td>
                    <td class="info-value">${orderDate}</td>
                </tr>
                 <tr>
                    <td class="info-label">Trạng thái đơn hàng:</td>
                    <td class="info-value" style="color: #C26C85; font-weight:bold;">PENDING</td>
                </tr>
                <tr>
                    <td class="info-label">Tổng cộng:</td>
                    <td class="info-value" style="font-size: 18px; font-weight: bold; color: #C26C85;">
                        ${formatCurrency(totalAmount)}
                    </td>
                </tr>
            </table>

            <h3 class="section-title">Chi tiết sản phẩm</h3>
            <table class="product-table">
                <thead>
                    <tr class="product-header">
                        <th style="width: 50%;">Sản phẩm</th>
                        <th style="width: 15%; text-align: center;">Số lượng</th>
                        <th style="width: 15%; text-align: right;">Đơn giá</th>
                        <th style="width: 20%; text-align: right;">Thành tiền</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHTML}
                </tbody>
            </table>

            <div style="text-align: right; margin-top: 20px; font-size: 14px;">
                <p style="margin: 5px 0;">Tạm tính: <strong>${formatCurrency(totalAmount + discountAmount - shippingFee)}</strong></p>
                <p style="margin: 5px 0;">Phí vận chuyển: <strong>${formatCurrency(shippingFee)}</strong></p>
                ${discountAmount > 0 ? `<p style="margin: 5px 0; color: #C26C85;">Giảm giá: <strong>- ${formatCurrency(discountAmount)}</strong></p>` : ''}
                <p style="margin: 10px 0; font-size: 18px; font-weight: bold; color: #C26C85; border-top: 1px solid #ddd; padding-top: 10px; display: inline-block;">
                    Thanh toán: ${formatCurrency(totalAmount)}
                </p>
            </div>

            <h3 class="section-title">Địa chỉ giao hàng</h3>
            <p style="font-size: 15px; color: #333; line-height: 1.6;">
                <strong>${address.fullName}</strong><br>
                Số điện thoại: ${address.phone}<br>
                ${address.street}, ${address.ward}, ${address.city}
            </p>

            <p style="margin-top: 30px; font-size: 14px; color: #666;">
                Nếu có bất kỳ câu hỏi nào về đơn hàng, vui lòng liên hệ với chúng tôi qua email fuchsia_cskh@gmail.com.
            </p>
            <p>Trân trọng,</p>
        </div>
    </div>

    </body>
    </html>
    `;
};