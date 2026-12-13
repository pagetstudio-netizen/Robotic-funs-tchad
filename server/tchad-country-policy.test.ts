import test from "node:test";
import assert from "node:assert/strict";
import {
  isPlatformCountry,
  normalizeTchadOperator,
  PLATFORM_COUNTRY,
} from "../shared/country-policy";

test("the platform country is Chad with the two requested mobile-money operators", () => {
  assert.deepEqual(PLATFORM_COUNTRY, {
    code: "TD",
    name: "Tchad",
    currency: "XAF",
    phonePrefix: "235",
    operators: ["Airtel Money", "Moov Money Tchad"],
  });
});

test("only Chad is an allowed platform country", () => {
  assert.equal(isPlatformCountry("td"), true);
  assert.equal(isPlatformCountry("TG"), false);
  assert.equal(isPlatformCountry(undefined), false);
});

test("legacy operator spellings normalize to the two Chad operators", () => {
  assert.equal(normalizeTchadOperator("Airtel Tchad"), "Airtel Money");
  assert.equal(normalizeTchadOperator("AirTel Money"), "Airtel Money");
  assert.equal(normalizeTchadOperator("Moov Africa Tchad"), "Moov Money Tchad");
  assert.equal(normalizeTchadOperator("Moov Money"), "Moov Money Tchad");
  assert.equal(normalizeTchadOperator("Orange Money"), null);
});
