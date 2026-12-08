import { describe } from "mocha";
import { expect } from "chai";
import axios from "axios";
import nock from "nock";
import path from "node:path";
import fsPromises from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "url";
import type { ScanContent } from "../src/type/ScanContent.js";
import { uploadImagesToNextcloud } from "../src/nextcloud/nextcloud.js";
import { uploadImagesAsSeparateDocumentsToPaperless } from "../src/paperless/paperless.js";
import { uploadImagesToS3 } from "../src/s3/s3.js";
import { UPLOAD_TIMEOUT_MS } from "../src/uploadTimeout.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// axios waits forever unless a timeout is set, so a stalled upload target would
// hang the scan job. Every upload request must therefore carry a timeout.
describe("upload request timeouts", () => {
  const filePath = path.resolve(__dirname, "./asset/upload_timeout_sample.jpg");
  const seen: { url: string | undefined; timeout: number | undefined }[] = [];
  let interceptorId: number;
  let scanJobContent: ScanContent;

  beforeEach(async () => {
    nock.cleanAll();
    nock.disableNetConnect();
    seen.length = 0;
    interceptorId = axios.interceptors.request.use((config) => {
      seen.push({ url: config.url, timeout: config.timeout });
      return config;
    });
    if (!existsSync(path.dirname(filePath))) {
      await fsPromises.mkdir(path.dirname(filePath), { recursive: true });
    }
    await fsPromises.writeFile(filePath, "fake-jpg-content");
    scanJobContent = {
      elements: [
        {
          pageNumber: 1,
          path: filePath,
          width: 400,
          height: 300,
          xResolution: 96,
          yResolution: 96,
        },
      ],
    };
  });

  afterEach(() => {
    axios.interceptors.request.eject(interceptorId);
    nock.cleanAll();
    nock.enableNetConnect();
  });

  function expectEveryRequestToHaveATimeout(expectedRequests: number) {
    expect(seen).to.have.length(expectedRequests);
    for (const request of seen) {
      expect(request.timeout, request.url).to.equal(UPLOAD_TIMEOUT_MS);
    }
  }

  it("sets a timeout on the Nextcloud folder check and upload", async () => {
    const base = "https://nextcloud.example.test";
    nock(base)
      .intercept("/remote.php/dav/files/scanner/scan", "PROPFIND")
      .reply(207, '<d:multistatus xmlns:d="DAV:"/>')
      .put(/\/remote\.php\/dav\/files\/scanner\/scan\/.*/)
      .reply(201);

    await uploadImagesToNextcloud(scanJobContent, {
      baseUrl: base,
      username: "scanner",
      password: "secret",
      uploadFolder: "scan",
      keepFiles: true,
    });

    expectEveryRequestToHaveATimeout(2);
  });

  it("sets a timeout on the Paperless upload", async () => {
    nock("http://paperless.example.test")
      .post("/api/documents/post_document/")
      .reply(200, '"task-id"');

    await uploadImagesAsSeparateDocumentsToPaperless(scanJobContent, {
      postDocumentUrl:
        "http://paperless.example.test/api/documents/post_document/",
      authToken: "token",
      keepFiles: true,
      groupMultiPageScanIntoAPdf: false,
      alwaysSendAsPdfFile: false,
    });

    expectEveryRequestToHaveATimeout(1);
  });

  it("sets a timeout on the S3 upload", async () => {
    nock("https://scans.s3.example.test").put(/.*/).reply(200);

    await uploadImagesToS3(scanJobContent, {
      endpointUrl: "https://s3.example.test",
      region: "us-east-1",
      bucket: "scans",
      accessKeyId: "key",
      secretAccessKey: "secret",
      prefix: "2026/08",
      forcePathStyle: false,
      keepFiles: true,
    });

    expectEveryRequestToHaveATimeout(1);
  });
});
