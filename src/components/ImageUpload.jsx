import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ImagePlus,
  LoaderCircle,
} from "lucide-react";

function ImageUpload({
  uploadedImageUrl,
  onUploadSuccess,
}) {
  const widgetRef =
    useRef(null);

  const uploadSuccessRef =
    useRef(
      onUploadSuccess
    );

  const [
    uploading,
    setUploading,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  // Keep latest callback
  useEffect(() => {
    uploadSuccessRef.current =
      onUploadSuccess;
  }, [onUploadSuccess]);

  const restorePageScroll =
    () => {
      document.body.style.overflow =
        "";

      document.documentElement.style.overflow =
        "";
    };

  // ========================================
  // CLOUDINARY WIDGET
  // ========================================

  useEffect(() => {
    if (
      !window.cloudinary
    ) {
      setErrorMessage(
        "Cloudinary upload tool did not load. Refresh the page."
      );

      return undefined;
    }

    widgetRef.current =
      window.cloudinary.createUploadWidget(
        {
          cloudName:
            "d8gemmgj",

          uploadPreset:
            "hikbasket_products",

          sources: [
            "local",
            "camera",
          ],

          multiple: false,

          resourceType:
            "image",

          clientAllowedFormats:
            [
              "jpg",
              "jpeg",
              "png",
              "webp",
            ],

          maxFileSize:
            5000000,

          cropping: true,

          showSkipCropButton:
            true,
        },
        (
          error,
          result
        ) => {
          if (error) {
            console.error(
              "Cloudinary upload error:",
              error
            );

            setUploading(
              false
            );

            setErrorMessage(
              "Image upload failed. Please try again."
            );

            restorePageScroll();

            return;
          }

          if (
            result?.event ===
            "upload-added"
          ) {
            setUploading(
              true
            );

            setErrorMessage(
              ""
            );
          }

          if (
            result?.event ===
              "success" &&
            result?.info
              ?.secure_url
          ) {
            const uploadedUrl =
              result.info
                .secure_url;

            setUploading(
              false
            );

            setErrorMessage(
              ""
            );

            uploadSuccessRef.current?.(
              uploadedUrl
            );

            widgetRef.current?.close();

            setTimeout(() => {
              restorePageScroll();
            }, 200);
          }

          if (
            result?.event ===
              "close" ||
            result?.event ===
              "abort" ||
            result?.event ===
              "queues-end"
          ) {
            setUploading(
              false
            );

            setTimeout(() => {
              restorePageScroll();
            }, 200);
          }
        }
      );

    return () => {
      widgetRef.current?.destroy?.();

      widgetRef.current =
        null;

      restorePageScroll();
    };
  }, []);

  // ========================================
  // OPEN WIDGET
  // ========================================

  const openWidget =
    () => {
      if (
        !widgetRef.current
      ) {
        setErrorMessage(
          "Upload tool is not ready. Refresh the page."
        );

        return;
      }

      setErrorMessage(
        ""
      );

      widgetRef.current.open();
    };

  return (
    <div className="image-upload-container">
      <button
        type="button"
        className="image-upload-button"
        onClick={
          openWidget
        }
        disabled={
          uploading
        }
      >
        {uploading ? (
          <>
            <LoaderCircle
              size={19}
            />

            Uploading...
          </>
        ) : (
          <>
            <ImagePlus
              size={19}
            />

            {uploadedImageUrl
              ? "Change Uploaded Image"
              : "Choose Product Image"}
          </>
        )}
      </button>

      {uploadedImageUrl && (
        <div className="image-upload-preview">
          <img
            src={
              uploadedImageUrl
            }
            alt="Uploaded product preview"
          />

          <p>
            Image uploaded
            successfully.
          </p>
        </div>
      )}

      {errorMessage && (
        <p className="image-upload-error">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export default ImageUpload;