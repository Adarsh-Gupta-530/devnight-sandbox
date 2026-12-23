const path = require("node:path");
const fs = require("node:fs");
const crypto = require("node:crypto");

class FileUploadService {
    constructor(options = {}) {
        this.uploadDir = options.uploadDir || path.join(process.cwd(), "uploads");
        this.maxFileSize = options.maxFileSize || 5 * 1024 * 1024; // 5MB default
        this.allowedMimeTypes = options.allowedMimeTypes || [
            "image/jpeg",
            "image/png",
            "image/gif",
            "application/pdf",
            "text/plain"
        ];
    }

    sanitizeFilename(filename) {
        if (!filename || typeof filename !== "string") {
            return "unnamed_file";
        }
        const base = path.basename(filename);
        // Replace spaces with underscores and remove other unsafe characters
        const sanitized = base.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9._-]/g, "").replace(/_+/g, "_");
        const cleaned = sanitized.replace(/^[\.]+/, "");
        return cleaned || "unnamed_file";
    }

    validateFile(file) {
        if (!file) {
            throw new Error("No file provided");
        }

        if (typeof file.size !== "number") {
            throw new Error("Invalid file size");
        }

        if (file.size > this.maxFileSize) {
            throw new Error(`File size exceeds maximum allowed limit of ${this.maxFileSize} bytes`);
        }

        if (file.mimetype && !this.allowedMimeTypes.includes(file.mimetype)) {
            throw new Error(`MIME type '${file.mimetype}' is not allowed`);
        }
    }

    async saveFile(file) {
        this.validateFile(file);

        if (!fs.existsSync(this.uploadDir)) {
            fs.mkdirSync(this.uploadDir, { recursive: true });
        }

        const originalName = file.originalname || file.name || "file";
        const safeName = this.sanitizeFilename(originalName);
        const uniquePrefix = crypto.randomBytes(8).toString("hex");
        const finalFilename = `${uniquePrefix}-${safeName}`;
        const destinationPath = path.join(this.uploadDir, finalFilename);

        try {
            if (file.buffer) {
                fs.writeFileSync(destinationPath, file.buffer);
            } else if (file.path && fs.existsSync(file.path)) {
                fs.copyFileSync(file.path, destinationPath);
            } else {
                throw new Error("File content buffer or path is required");
            }

            return {
                filename: finalFilename,
                originalName: originalName,
                path: destinationPath,
                size: file.size,
                mimetype: file.mimetype
            };
        } catch (error) {
            throw new Error(`Storage failure: ${error.message}`);
        }
    }
}

module.exports = FileUploadService;
