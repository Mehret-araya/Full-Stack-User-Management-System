import mongoose from "mongoose";

const adminInviteSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Admin" },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);

adminInviteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const AdminInvite = mongoose.model("AdminInvite", adminInviteSchema);

export default AdminInvite;
