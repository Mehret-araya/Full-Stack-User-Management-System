import mongoose from "mongoose";

const adminSessionSchema = new mongoose.Schema(
  {
    tokenId: { type: String, required: true, unique: true },
    adminId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);

adminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const AdminSession = mongoose.model("AdminSession", adminSessionSchema);

export default AdminSession;
