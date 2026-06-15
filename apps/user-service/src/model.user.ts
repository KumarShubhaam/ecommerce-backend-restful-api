import mongoose, { type InferSchemaType } from 'mongoose';
import bcrypt from 'bcrypt';

export interface IUserMethods {
  comparePassword(plainTextPassword: string): Promise<boolean>;
}

const UserSchema = new mongoose.Schema({
    name: {
      first: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        lowercase: true
      },
      middle: {
        type: String,
        trim: true,
        lowercase: true
      },
      last: {
        type: String,
        trim: true,
        lowercase: true
      }
    },
    username: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      lowercase: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true
    },
    gender: {
      type: String,
      trim: true,
      enum: ['Male', 'Female', 'Other'],
      required: [true, 'Gender is required']
    },
    password: {
      type: String,
      required: true
    },
  },
  {
    timestamps: true
  }
)

UserSchema.methods.comparePassword = async function (plainTextPassword: string): Promise<boolean> {
  const hashedPassword = this?.password as string | undefined;
  if (!hashedPassword) return false;
  return await bcrypt.compare(plainTextPassword, hashedPassword);
}

export type UserType = InferSchemaType<typeof UserSchema>;

export const UserModel = mongoose.model<UserType, mongoose.Model<UserType, {}, IUserMethods>>('users', UserSchema);
export type UserDocument = InstanceType<typeof UserModel>;