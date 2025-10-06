import { useState, useRef } from "react";
import { toast } from "react-hot-toast";
import { FaCamera, FaTrash, FaSpinner, FaCheck, FaTimes } from "react-icons/fa";

const AvatarUpload = ({ currentAvatar, onAvatarUpdate }) => {
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null); // ✅ Preview state
  const [selectedFile, setSelectedFile] = useState(null); // ✅ Selected file
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file first
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error("File too large. Maximum size is 5MB");
        return;
      }

      // ✅ Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setSelectedFile(file);
    }
  };

  const confirmUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("avatar", selectedFile);

      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/user/avatar/upload`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const data = await response.json();
      console.log("📸 Upload response:", data); // Debug log

      if (response.ok) {
        console.log("📸 Avatar URL:", data.avatarUrl); // Debug log
        toast.success("Avatar uploaded successfully!");
        onAvatarUpdate(data.avatarUrl);

        // ✅ Clear preview after successful upload
        cancelPreview();
      } else {
        throw new Error(data.message || "Upload failed");
      }
    } catch (error) {
      console.error("📸 Upload error:", error);
      toast.error(error.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const cancelPreview = () => {
    // ✅ Clean up preview
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const deleteAvatar = async () => {
    setDeleting(true);

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/user/avatar/delete`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (response.ok) {
        toast.success("Avatar deleted successfully!");
        onAvatarUpdate(null);
      } else {
        throw new Error(data.message || "Delete failed");
      }
    } catch (error) {
      toast.error(error.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  // ✅ Determine which image to show
  const displayImage = previewUrl || currentAvatar;

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Avatar Display */}
      <div className="relative">
        <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-purple-500 to-blue-500 p-1">
          <div className="w-full h-full rounded-full overflow-hidden bg-white/10 backdrop-blur-sm flex items-center justify-center">
            {displayImage ? (
              <img
                src={displayImage}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <FaCamera className="text-white/50 text-2xl" />
            )}
          </div>
        </div>

        {/* ✅ Preview indicator */}
        {previewUrl && (
          <div className="absolute -top-2 -right-2 bg-blue-500 rounded-full p-2">
            <span className="text-white text-xs font-bold">NEW</span>
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
            <FaSpinner className="animate-spin text-white text-xl" />
          </div>
        )}
      </div>

      {/* ✅ Preview Mode Buttons */}
      {previewUrl && !uploading && (
        <div className="flex space-x-3">
          <button
            onClick={confirmUpload}
            className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium hover:from-green-600 hover:to-emerald-600 transition-all duration-200 flex items-center space-x-2"
          >
            <FaCheck size={16} />
            <span>Confirm Upload</span>
          </button>

          <button
            onClick={cancelPreview}
            className="px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg font-medium hover:from-gray-600 hover:to-gray-700 transition-all duration-200 flex items-center space-x-2"
          >
            <FaTimes size={16} />
            <span>Cancel</span>
          </button>
        </div>
      )}

      {/* ✅ Normal Mode Buttons */}
      {!previewUrl && (
        <div className="flex space-x-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || deleting}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 transition-all duration-200 disabled:opacity-50 flex items-center space-x-2"
          >
            <FaCamera size={16} />
            <span>{currentAvatar ? "Change" : "Upload"}</span>
          </button>

          {currentAvatar && (
            <button
              onClick={deleteAvatar}
              disabled={uploading || deleting}
              className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg font-medium hover:from-red-600 hover:to-pink-600 transition-all duration-200 disabled:opacity-50 flex items-center space-x-2"
            >
              {deleting ? (
                <FaSpinner className="animate-spin" size={16} />
              ) : (
                <FaTrash size={16} />
              )}
              <span>Delete</span>
            </button>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* ✅ Instructions */}
      <div className="text-center text-white/60 text-sm">
        {previewUrl ? (
          <p className="text-blue-300">Preview your new avatar above</p>
        ) : (
          <>
            <p>JPG, PNG or WebP. Max 5MB.</p>
            <p>Image will be resized to 400x400px.</p>
          </>
        )}
      </div>
    </div>
  );
};

export default AvatarUpload;
