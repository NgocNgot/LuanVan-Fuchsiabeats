const express = require('express');
const router = express.Router();
const ArtistController = require('../controllers/ArtistController');
const authMiddleware = require('../middlewares/authMiddleware');
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.get('/', ArtistController.getAllArtists);
router.get("/:id", ArtistController.getArtistById);

// CREATE (Admin / Manager)
router.post(
    '/',
    authMiddleware,
    checkPermission("CREATE_ARTIST"), // Adjust permission name if needed
    ArtistController.createArtist
);

// UPDATE (Admin / Manager)
router.put(
    '/:id',
    authMiddleware,
    checkPermission("UPDATE_ARTIST"), // Adjust permission name if needed
    ArtistController.updateArtist
);

// DELETE (Admin)
router.delete(
    '/:id',
    authMiddleware,
    checkPermission("DELETE_ARTIST"), // Adjust permission name if needed
    ArtistController.deleteArtist
);

module.exports = router;