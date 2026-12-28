import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateWaTax } from "../src/lib/tax";

describe("calculateWaTax", () => {
  it("taxes $1,000,000 of a $2,000,000 resident household at 9.9%", () => {
    const result = calculateWaTax({
      householdIncome: 2_000_000,
      waSourceShare: 1,
      filingStatus: "household",
    });
    assert.equal(result.waSourceIncome, 2_000_000);
    assert.equal(result.deduction, 1_000_000);
    assert.equal(result.taxableIncome, 1_000_000);
    assert.equal(result.annualTax, 99_000);
    assert.equal(result.fiveYearTax, 495_000);
    assert.equal(result.deductionProrated, false);
  });

  it("uses one shared $1,000,000 deduction for single and household filers", () => {
    const household = calculateWaTax({
      householdIncome: 2_500_000,
      waSourceShare: 1,
      filingStatus: "household",
    });
    const single = calculateWaTax({
      householdIncome: 2_500_000,
      waSourceShare: 1,
      filingStatus: "single",
    });
    assert.equal(household.annualTax, single.annualTax);
    assert.equal(household.annualTax, 148_500);
  });

  it("returns zero tax at or below the $1,000,000 household threshold", () => {
    const at = calculateWaTax({
      householdIncome: 1_000_000,
      waSourceShare: 1,
      filingStatus: "single",
    });
    const below = calculateWaTax({
      householdIncome: 500_000,
      waSourceShare: 1,
      filingStatus: "household",
    });
    assert.equal(at.annualTax, 0);
    assert.equal(below.annualTax, 0);
    assert.equal(below.belowThreshold, true);
  });

  it("prorates the deduction when WA-source share is below 100%", () => {
    const result = calculateWaTax({
      householdIncome: 2_000_000,
      waSourceShare: 0.5,
      filingStatus: "household",
    });
    assert.equal(result.waSourceIncome, 1_000_000);
    assert.equal(result.deduction, 500_000);
    assert.equal(result.taxableIncome, 500_000);
    assert.equal(result.annualTax, 49_500);
    assert.equal(result.deductionProrated, true);
  });

  it("returns zero Washington tax when WA-source share is 0%", () => {
    const result = calculateWaTax({
      householdIncome: 4_000_000,
      waSourceShare: 0,
      filingStatus: "single",
    });
    assert.equal(result.waSourceIncome, 0);
    assert.equal(result.annualTax, 0);
  });
});
