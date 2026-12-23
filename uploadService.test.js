const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const fs = require("node:fs");
const FileUploadService = require("./uploadService");

test("FileUploadService sanitizes unsafe filenames and path traversal", () => {
    const service = new FileUploadService();
    assert.equal(service.sanitizeFilename("../../etc/passwd"), "passwd");
    assert.equal(service.sanitizeFilename("my file name!@#.png"), "my_file_name.png");
    assert.equal(service.sanitizeFilename(".hiddenfile"), "hiddenfile");
    assert.equal(service.sanitizeFilename(""), "unnamed_file");
});

test("FileUploadService validates file size limits", () => {
    const service = new FileUploadService({ maxFileSize: 100 });
    const largeFile = {
        size: 200,
        mimetype: "text/plain",
        originalname: "test.txt",
        buffer: Buffer.from("abc")
    };

    assert.throws(() => {
        service.validateFile(largeFile);
    }, /File size exceeds maximum allowed limit/);
});

test("FileUploadService validates allowed MIME types", () => {
    const service = new FileUploadService({ allowedMimeTypes: ["image/png"] });
    const badMimeFile = {
        size: 10,
        mimetype: "application/x-msdownload",
        originalname: "malware.exe",
        buffer: Buffer.from("abc")
    };

    assert.throws(() => {
        service.validateFile(badMimeFile);
    }, { message: "MIME type 'application/x-msdownload' is not allowed" });
});

test("FileUploadService successfully saves valid file buffer", async () => {
    const testUploadDir = path.join(process.cwd(), "test-uploads");
    const service = new FileUploadService({ uploadDir: testUploadDir, maxFileSize: 1024 });

    const file = {
        size: 12,
        mimetype: "text/plain",
        originalname: "hello world.txt",
        buffer: Buffer.from("Hello world!")
    };

    const result = await service.saveFile(file);
    assert.ok(result.filename);
    assert.equal(result.originalName, "hello world.txt");
    assert.equal(result.size, 12);
    assert.ok(fs.existsSync(result.path));

    // Cleanup
    fs.rmSync(testUploadDir, { recursive: true, force: true });
});

test("FileUploadService handles missing file gracefully", async () => {
    const service = new FileUploadService();
    await assert.rejects(async () => {
        await service.saveFile(null);
    }, /No file provided/);
});
