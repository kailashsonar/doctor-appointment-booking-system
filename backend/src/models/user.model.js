import mongoose, {Schema} from "mongoose";
import bcrypt from 'bcrypt';

const userSchema = new Schema({ 
    username: {
        type: String,
        required: [true, "name is required field"],
        minLength: [3, "minimum 3 charachtor name is required"]
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true, 
        minLength: 4
    },
    role: {
        type: String,
        enum: ['CLIENT', 'DOCTOR', 'ADMIN'],
        default: "CLIENT"
    },
    isBlocked: {
        type: Boolean,
        default: false
    },
    profileImg: {
      type: {
        url: String,
        publicId: String
      },
      default: {
        url: "",
        publicId: ""
      }
    }
}, { timestamps: true});

userSchema.pre("save", async function() {
    if(this.isModified('password')){
        this.password = await bcrypt.hash(this.password, 10);
    }    
});

userSchema.methods.checkPassword = async function(password){
    return await bcrypt.compare(password, this.password)
}

export const User = mongoose.model("User", userSchema);


// {
//   "_id": "6857c4e5c8d9f12345678902",
//   "name": "abc",
//   "email": "abc@gmail.com",
//   "password": "$2b$10$hashedpassword",
//   "role": "client",
//   "createdAt": "2026-06-22T10:00:00.000Z",
//   "updatedAt": "2026-06-22T10:00:00.000Z"
// }
