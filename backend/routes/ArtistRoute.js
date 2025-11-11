const express = require('express');
const router = express.Router();
const ArtistController = require('../controllers/ArtistController');
const authMiddleware = require('../middlewares/authMiddleware');
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.get('/', ArtistController.getAllArtists);
router.get("/:id", ArtistController.getArtistById);

router.post(
    '/',
    authMiddleware,
    checkPermission("CREATE_ARTIST"),
    ArtistController.createArtist
);

router.put(
    '/:id',
    authMiddleware,
    checkPermission("UPDATE_ARTIST"),
    ArtistController.updateArtist
);

router.delete(
    '/:id',
    authMiddleware,
    checkPermission("DELETE_ARTIST"),
    ArtistController.deleteArtist
);

module.exports = router;