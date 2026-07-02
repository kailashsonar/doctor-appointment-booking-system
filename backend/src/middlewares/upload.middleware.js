import multer from "multer";

const uploadMemory = multer({
    storage: multer.memoryStorage(),
    fileFilter: function (req, file, cb) {
        const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
        const validMimetype = allowed.includes(file.mimetype);
        
        if (validMimetype) {
            return cb(null, true);
        }

        return cb(new Error("Only JPEG, PNG, GIF, and WEBP images are allowed"), false);

    },
    limits: {
        fileSize: 2 * 1024 * 1024 
    }
});

export default uploadMemory;
