var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');
require('dotenv').config();
const mongoose = require('mongoose');

var indexRouter = require('./routes/index');
var sliderRouter = require('./routes/SliderRoute');
var categoryRouter = require('./routes/CategoryRoute');
var productRouter = require('./routes/ProductRoute');
var artistRouter = require('./routes/ArtistRoute');
var roleRouter = require('./routes/RoleRoute');
var userRouter = require('./routes/UserRoute');
var customerRouter = require('./routes/CustomerRoute');
var addressRouter = require('./routes/AddressRoute');
var cartRouter = require('./routes/CartRoute');
var orderRouter = require('./routes/OrderRoute');
var paymentRouter = require('./routes/PaymentRoute');
var voucherRouter = require('./routes/VoucherRoute');
var uploadRouter = require('./routes/UploadRoute');

var eventRouter = require('./routes/EventRoute');
var zoneRouter = require('./routes/ZoneRoute');
var seatRouter = require('./routes/SeatRoute');
var stageRouter = require('./routes/StageRoute');
var eventSeatRouter = require('./routes/EventSeatRoute');
var ticketRouter = require('./routes/TicketRoute');
var bookingRouter = require('./routes/BookingRoute');

var app = express();
app.set('trust proxy', 1);

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true
}));

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', function (_req, res) {
  res.status(200).json({ status: 'ok' });
});

app.use('/', indexRouter);
app.use('/api/sliders', sliderRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/products', productRouter);
app.use('/api/artists', artistRouter);
app.use('/api/roles', roleRouter);
app.use('/api/users', userRouter);
app.use('/api/customers', customerRouter);
app.use('/api/addresses', addressRouter);
app.use('/api/carts', cartRouter);
app.use('/api/orders', orderRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/vouchers', voucherRouter);
app.use('/api/upload', uploadRouter);

app.use('/api/events', eventRouter);
app.use('/api/zones', zoneRouter);
app.use('/api/seats', seatRouter);
app.use('/api/stages', stageRouter);
app.use('/api/event-seats', eventSeatRouter);
app.use('/api/tickets', ticketRouter);
app.use('/api/bookings', bookingRouter);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  const statusCode = err.message === 'Not allowed by CORS' ? 403 : (err.status || 500);

  if (req.originalUrl.startsWith('/api') || err.message === 'Not allowed by CORS') {
    return res.status(statusCode).json({
      message: err.message || 'Internal Server Error'
    });
  }

  // render the error page
  res.status(statusCode);
  res.render('error');
});

module.exports = app;
