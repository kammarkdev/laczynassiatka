import { describe, expect, it } from "vitest";
import { jsonResponse, errorResponse } from "./errors";
import type { ApiErrorCode } from "./errors";

describe("jsonResponse", () => {
  it("should create response with default status 200", () => {
    const body = { message: "Success" };
    const response = jsonResponse(body);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/json; charset=utf-8");
  });

  it("should create response with custom status", () => {
    const body = { message: "Created" };
    const response = jsonResponse(body, 201);

    expect(response.status).toBe(201);
  });

  it("should serialize body to JSON", async () => {
    const body = { id: 123, name: "Test", active: true };
    const response = jsonResponse(body);
    const parsed = await response.json();

    expect(parsed).toEqual(body);
  });

  it("should handle array as body", async () => {
    const body = [1, 2, 3, 4, 5];
    const response = jsonResponse(body);
    const parsed = await response.json();

    expect(parsed).toEqual(body);
  });

  it("should handle null as body", async () => {
    const response = jsonResponse(null);
    const parsed = await response.json();

    expect(parsed).toBeNull();
  });

  it("should merge custom headers with default content-type", () => {
    const body = { message: "Test" };
    const customHeaders = { "X-Custom-Header": "custom-value" };
    const response = jsonResponse(body, 200, customHeaders);

    expect(response.headers.get("content-type")).toBe("application/json; charset=utf-8");
    expect(response.headers.get("X-Custom-Header")).toBe("custom-value");
  });

  it("should allow overriding content-type header", () => {
    const body = { message: "Test" };
    const customHeaders = { "content-type": "application/vnd.api+json" };
    const response = jsonResponse(body, 200, customHeaders);

    expect(response.headers.get("content-type")).toBe("application/vnd.api+json");
  });

  it("should handle empty object", async () => {
    const response = jsonResponse({});
    const parsed = await response.json();

    expect(parsed).toEqual({});
  });

  it("should handle nested objects", async () => {
    const body = {
      user: {
        id: 1,
        profile: {
          name: "John",
          settings: { theme: "dark" },
        },
      },
    };
    const response = jsonResponse(body);
    const parsed = await response.json();

    expect(parsed).toEqual(body);
  });

  it("should handle status 404", () => {
    const response = jsonResponse({ error: "Not found" }, 404);
    expect(response.status).toBe(404);
  });

  it("should handle status 500", () => {
    const response = jsonResponse({ error: "Internal error" }, 500);
    expect(response.status).toBe(500);
  });
});

describe("errorResponse", () => {
  it("should create error response with correct structure", async () => {
    const code: ApiErrorCode = "not_found";
    const message = "Resource not found";
    const response = errorResponse(code, message, 404);

    expect(response.status).toBe(404);
    const body = await response.json();
    expect(body).toEqual({ error: code, message });
  });

  it("should handle invalid_query error", async () => {
    const response = errorResponse("invalid_query", "Invalid query parameters", 400);

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body).toEqual({
      error: "invalid_query",
      message: "Invalid query parameters",
    });
  });

  it("should handle invalid_body error", async () => {
    const response = errorResponse("invalid_body", "Invalid request body", 400);

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toBe("invalid_body");
  });

  it("should handle invalid_submission error", async () => {
    const response = errorResponse("invalid_submission", "Submission data is invalid", 400);

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toBe("invalid_submission");
  });

  it("should handle unauthorized error", async () => {
    const response = errorResponse("unauthorized", "Authentication required", 401);

    expect(response.status).toBe(401);
    const body = await response.json();
    expect(body).toEqual({
      error: "unauthorized",
      message: "Authentication required",
    });
  });

  it("should handle forbidden error", async () => {
    const response = errorResponse("forbidden", "Access denied", 403);

    expect(response.status).toBe(403);
    const body = await response.json();
    expect(body).toEqual({
      error: "forbidden",
      message: "Access denied",
    });
  });

  it("should handle not_found error", async () => {
    const response = errorResponse("not_found", "Player not found", 404);

    expect(response.status).toBe(404);
    const body = await response.json();
    expect(body.error).toBe("not_found");
    expect(body.message).toBe("Player not found");
  });

  it("should handle internal_error", async () => {
    const response = errorResponse("internal_error", "Something went wrong", 500);

    expect(response.status).toBe(500);
    const body = await response.json();
    expect(body).toEqual({
      error: "internal_error",
      message: "Something went wrong",
    });
  });

  it("should have correct content-type header", () => {
    const response = errorResponse("not_found", "Not found", 404);
    expect(response.headers.get("content-type")).toBe("application/json; charset=utf-8");
  });

  it("should handle empty message", async () => {
    const response = errorResponse("not_found", "", 404);
    const body = await response.json();
    expect(body.message).toBe("");
  });

  it("should handle long error messages", async () => {
    const longMessage = "A".repeat(500);
    const response = errorResponse("internal_error", longMessage, 500);
    const body = await response.json();
    expect(body.message).toBe(longMessage);
  });
});
