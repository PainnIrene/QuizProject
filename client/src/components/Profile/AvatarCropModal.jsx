import { useState, useRef, useCallback } from "react";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { toast } from "react-hot-toast";
import { FaTimes, FaCheck, FaCamera, FaSpinner } from "react-icons/fa";

const AvatarCropModal = ({ isOpen, onClose, onSave }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({
    unit: "%",
    x: 25,
    y: 25,
    width: 50,
    height: 50,
    aspect: 1, // 1:1 aspect ratio
  });
  const [completedCrop, setCompletedCrop] = useState(null);
  const [uploading, setUploading] = useState(false);

  const imgRef = useRef(null);
  const fileInputRef = useRef(null);

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large. Maximum size is 5MB");
      return;
    }

    setSelectedFile(file);

    // Create preview URL
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageSrc(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  // Get cropped image as blob
  const getCroppedImg = useCallback(() => {
    return new Promise((resolve) => {
      if (!completedCrop || !imgRef.current) {
        resolve(null);
        return;
      }

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const image = imgRef.current;

      // Calculate crop dimensions
      const scaleX = image.naturalWidth / image.width;
      const scaleY = image.naturalHeight / image.height;

      // Set canvas size to crop size
      canvas.width = completedCrop.width * scaleX;
      canvas.height = completedCrop.height * scaleY;

      // Draw cropped image
      ctx.drawImage(
        image,
        completedCrop.x * scaleX,
        completedCrop.y * scaleY,
        completedCrop.width * scaleX,
        completedCrop.height * scaleY,
        0,
        0,
        canvas.width,
        canvas.height
      );

      // Convert to blob
      canvas.toBlob(
        (blob) => {
          resolve(blob);
        },
        "image/webp",
        0.85
      );
    });
  }, [completedCrop]);

  // Handle save
  const handleSave = async () => {
    if (!completedCrop) {
      toast.error("Please select an area to crop");
      return;
    }

    setUploading(true);

    try {
      const croppedBlob = await getCroppedImg();
      if (!croppedBlob) {
        throw new Error("Failed to crop image");
      }

      // Create file from blob
      const croppedFile = new File([croppedBlob], "avatar.webp", {
        type: "image/webp",
      });

      // Upload to server
      const formData = new FormData();
      formData.append("avatar", croppedFile);

      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/user/avatar/upload`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const data = await response.json();

      if (response.ok) {
        toast.success("Avatar updated successfully!");
        onSave(data.avatarUrl);
        handleClose();
      } else {
        throw new Error(data.message || "Upload failed");
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error.message || "Failed to save avatar");
    } finally {
      setUploading(false);
    }
  };

  // Handle close
  const handleClose = () => {
    setSelectedFile(null);
    setImageSrc(null);
    setCrop({
      unit: "%",
      x: 25,
      y: 25,
      width: 50,
      height: 50,
      aspect: 1,
    });
    setCompletedCrop(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-md rounded-2xl w-full max-w-2xl border border-white/20 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white">
            Update Profile Picture
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <FaTimes className="text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {!imageSrc ? (
            // File selection state
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full mx-auto mb-6 flex items-center justify-center">
                <FaCamera className="text-white text-2xl" />
              </div>
              <h3 className="text-white text-lg font-semibold mb-2">
                Select a photo
              </h3>
              <p className="text-white/60 mb-6">
                Choose a photo to upload as your profile picture
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-semibold hover:from-blue-600 hover:to-purple-600 transition-all duration-200"
              >
                Select Photo
              </button>
            </div>
          ) : (
            // Crop state
            <div>
              <div className="mb-4">
                <h3 className="text-white font-semibold mb-2">
                  Crop your photo
                </h3>
                <p className="text-white/60 text-sm">
                  Drag to reposition and use corners to resize
                </p>
              </div>

              {/* Crop area */}
              <div className="bg-black/20 rounded-lg p-4 mb-6">
                <ReactCrop
                  crop={crop}
                  onChange={(_, percentCrop) => setCrop(percentCrop)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={1}
                  className="max-h-96"
                >
                  <img
                    ref={imgRef}
                    src={imageSrc}
                    alt="Crop preview"
                    className="max-w-full max-h-96 object-contain"
                    onLoad={() => {
                      // Reset crop when image loads
                      const { width, height } = imgRef.current;
                      const size = Math.min(width, height) * 0.8;
                      const x = (width - size) / 2;
                      const y = (height - size) / 2;

                      setCrop({
                        unit: "px",
                        x: x,
                        y: y,
                        width: size,
                        height: size,
                        aspect: 1,
                      });
                    }}
                  />
                </ReactCrop>
              </div>

              {/* Actions */}
              <div className="flex space-x-4">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 py-3 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  <FaCamera size={16} />
                  <span>Choose Different Photo</span>
                </button>

                <button
                  onClick={handleSave}
                  disabled={uploading || !completedCrop}
                  className={`flex-1 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center space-x-2 ${
                    uploading || !completedCrop
                      ? "bg-gray-500/50 text-gray-300 cursor-not-allowed"
                      : "bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600"
                  }`}
                >
                  {uploading ? (
                    <FaSpinner className="animate-spin" size={16} />
                  ) : (
                    <FaCheck size={16} />
                  )}
                  <span>{uploading ? "Uploading..." : "Save"}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default AvatarCropModal;
