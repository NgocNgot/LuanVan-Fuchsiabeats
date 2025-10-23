const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");

router.post("/", upload.array("images", 10), (req, res) => {
    console.log("CLOUDFLARE_BUCKET_PUBLIC_ID =", process.env.CLOUDFLARE_BUCKET_PUBLIC_ID);
    const files = req.files.map((file) => {
        return `https://pub-${process.env.CLOUDFLARE_BUCKET_PUBLIC_ID}.r2.dev/${file.key}`;
    });

    res.json({ urls: files });
});

module.exports = router;
