import { v2 as cloudinary } from "cloudinary";
import AppError from "../utils/AppError.js";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRETE
});

export const uploadImageCloudinary = (buffer, userId) => {
    return new Promise((resolve, reject) => {
        if (!buffer) {
            return reject(new AppError("Image file is required", 400));
        }

        if(!userId){
            return reject(new AppError("User id is required", 400));
        }
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "user_profile",
                resource_type: "image",
                overwrite: true,
                public_id: `users/${userId}/profile`
            },
            (error, result) => {

                if (error) {
                    return reject(error);
                }


                return resolve({
                    imgUrl: result.secure_url,
                    publicId: result.public_id
                });
            }
        )

        uploadStream.end(buffer);
    });
};
