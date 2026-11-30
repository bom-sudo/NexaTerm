import { describe, expect, it } from "vitest";
import { translateErrorFor } from "./errors";

const th = (m: string) => translateErrorFor("th", m);

describe("translateError", () => {
  it("keeps English when the language is English", () => {
    expect(translateErrorFor("en", "Connection timed out")).toBe("Connection timed out");
  });
  it("translates exact messages", () => {
    expect(th("Connection timed out")).toBe("การเชื่อมต่อหมดเวลา");
    expect(th("Host must be 1-253 characters")).toBe("โฮสต์ต้องยาว 1-253 ตัวอักษร");
  });
  it("translates the kind prefix and the detail", () => {
    expect(th("Connection failed: Connection refused (is SSH running on that port?)")).toBe(
      "เชื่อมต่อไม่สำเร็จ: เครื่องปลายทางปฏิเสธการเชื่อมต่อ (มี SSH ทำงานที่พอร์ตนั้นหรือไม่)",
    );
    expect(th("Authentication failed: wrong passphrase for private key")).toBe("ล็อกอินไม่สำเร็จ: passphrase ของ private key ไม่ถูกต้อง");
  });
  it("translates patterns with variable parts", () => {
    expect(th("Permission denied for /dev/ttyUSB0. Add your user to the 'dialout' (or 'uucp') group and log in again.")).toBe(
      "ไม่มีสิทธิ์เข้าถึง /dev/ttyUSB0 ให้เพิ่มผู้ใช้ของคุณเข้ากลุ่ม 'dialout' (หรือ 'uucp') แล้วล็อกอินใหม่",
    );
    expect(th("Local port 8080 is already in use on 127.0.0.1")).toBe("พอร์ต 8080 บน 127.0.0.1 ถูกใช้งานอยู่แล้ว");
    expect(th("Connection failed: Lookup failed for nohost.example: No such host is known. (os error 11001)")).toBe(
      "เชื่อมต่อไม่สำเร็จ: ค้นหา DNS ของ nohost.example ไม่สำเร็จ: ไม่พบชื่อโฮสต์นี้ (os error 11001)",
    );
    expect(th("Authentication failed: jump host 'bastion' needs a saved password (edit that session and save it)")).toBe(
      "ล็อกอินไม่สำเร็จ: jump host 'bastion' ต้องมีรหัสผ่านที่บันทึกไว้ (แก้ไข session นั้นแล้วบันทึก)",
    );
  });
  it("translates OS errors by code", () => {
    expect(th("I/O error: Access is denied. (os error 5)")).toBe("ข้อผิดพลาด I/O: ไม่มีสิทธิ์เข้าถึง (os error 5)");
    expect(th("Cannot start ping: The system cannot find the file specified. (os error 2)")).toBe("เริ่ม ping ไม่ได้: ไม่พบไฟล์หรือโฟลเดอร์ (os error 2)");
  });
  it("returns unknown messages unchanged", () => {
    expect(th("Something completely new happened")).toBe("Something completely new happened");
  });
});
