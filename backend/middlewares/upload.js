const multer = require("multer");
const multerS3 = require("multer-s3");
const r2 = require("../config/r2");

const upload = multer({
    storage: multerS3({
        s3: r2,
        bucket: process.env.R2_BUCKET_NAME,
        // acl: "public-read",
        key: function (req, file, cb) {
            const uniqueName = Date.now().toString() + "-" + file.originalname;
            cb(null, uniqueName);
        },
    }),
});

module.exports = upload;
