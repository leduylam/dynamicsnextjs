// Ca kiểm src/utils/safe-redirect.ts (việc #3202). Chạy: npm run test:safe-redirect
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getSafeRedirect } from "../src/utils/safe-redirect.ts";

describe("getSafeRedirect", () => {
  for (const ok of ["/my-account/orders", "/my-account/orders?page=2#x", "/products/abc", "/"]) {
    it(`nhận ${ok}`, () => assert.equal(getSafeRedirect(ok), ok));
  }
  const bad = {
    "scheme http": "http://example.com",
    "scheme https": "https://example.com/x",
    "javascript:": "javascript:alert(1)",
    "//host": "//example.com",
    "/\\host": "/\\example.com",
    "xuống dòng": "/a\r\nLocation: https://evil",
    "tab": "/\t/example.com",
    "điều khiển": "/a\u0000b",
    "signin": "/signin",
    "signin locale+query": "/vi/signin?redirect=/x",
    "signup": "/signup",
    "tương đối": "my-account",
    "rỗng": "",
    "không phải chuỗi": ["/a"],
  };
  for (const [name, v] of Object.entries(bad)) {
    it(`từ chối ${name}`, () => assert.equal(getSafeRedirect(v), null));
  }
});
