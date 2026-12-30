import { describe } from "mocha";
import { expect } from "chai";
import path from "node:path";
import * as fs from "node:fs/promises";
import ScanStatus from "../src/hpModels/ScanStatus.js";
import { AdfState } from "../src/hpModels/AdfState.js";

import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe("ScanStatus", () => {
  describe("Parsing scanStatus.xml", async () => {
    let scanStatus: ScanStatus;

    before(async () => {
      const content: string = await fs.readFile(
        path.resolve(__dirname, "./asset/scanStatus.xml"),
        { encoding: "utf8" }, //
      );
      scanStatus = await ScanStatus.createScanStatus(content);
    });

    it("Parse adfState", async () => {
      expect(scanStatus.adfState).to.be.eq("Loaded");
    });
    it("Parse scannerState", async () => {
      expect(scanStatus.scannerState).to.be.eq("Idle");
    });
    it("getInputSource", async () => {
      expect(scanStatus.getInputSource()).to.be.eq("Adf");
    });
    it("isLoaded", async () => {
      expect(scanStatus.isLoaded()).to.be.eq(true);
    });
  });
  describe("Parsing sscanStatus_no_adf.xml", async () => {
    let scanStatus: ScanStatus;

    before(async () => {
      const content: string = await fs.readFile(
        path.resolve(__dirname, "./asset/scanStatus_no_adf.xml"),
        { encoding: "utf8" },
      );
      scanStatus = await ScanStatus.createScanStatus(content);
    });

    it("Parse adfState", async () => {
      expect(scanStatus.adfState).to.be.eq(AdfState.Empty);
    });
    it("Parse scannerState", async () => {
      expect(scanStatus.scannerState).to.be.eq("Idle");
    });
    it("getInputSource", async () => {
      expect(scanStatus.getInputSource()).to.be.eq("Platen");
    });
    it("isLoaded", async () => {
      expect(scanStatus.isLoaded()).to.be.eq(false);
    });
  });
  describe("Parsing a scanStatus with ScannerState AdfError", () => {
    it("does not throw and reports AdfError", async () => {
      const content = `<?xml version="1.0" encoding="UTF-8"?>
<ScanStatus xmlns="http://www.hp.com/schemas/imaging/con/cnx/scan/2008/08/19">
    <ScannerState>AdfError</ScannerState>
    <AdfState>Jammed</AdfState>
</ScanStatus>`;
      const scanStatus = await ScanStatus.createScanStatus(content);
      expect(scanStatus.scannerState).to.be.eq("AdfError");
    });
  });
});
