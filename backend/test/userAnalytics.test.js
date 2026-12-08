import assert from "node:assert/strict";
import test from "node:test";
import User from "../models/User.js";
import { getUserAnalytics } from "../controllers/userController.js";

function responseRecorder() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("analytics returns real aggregate metrics and twelve monthly buckets", async (t) => {
  const originalAggregate = User.aggregate;
  const now = new Date();
  const currentMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const previousMonthDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const previousMonth = `${previousMonthDate.getUTCFullYear()}-${String(previousMonthDate.getUTCMonth() + 1).padStart(2, "0")}`;
  let pipeline;
  User.aggregate = async (receivedPipeline) => {
    pipeline = receivedPipeline;
    return [{
      summary: [{ totalUsers: 7, averageAge: 31.26 }],
      newUsersThisMonth: [{ count: 2 }],
      registrations: [{ _id: currentMonth, count: 2 }, { _id: previousMonth, count: 1 }],
      recentUsers: [{ _id: "user-1", name: "Sam", email: "sam@example.test", age: 31 }],
    }];
  };
  t.after(() => { User.aggregate = originalAggregate; });

  const res = responseRecorder();
  await getUserAnalytics({}, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.totalUsers, 7);
  assert.equal(res.body.newUsersThisMonth, 2);
  assert.equal(res.body.averageAge, 31.3);
  assert.equal(res.body.registrations.length, 12);
  assert.equal(res.body.registrations.at(-1).month, currentMonth);
  assert.equal(res.body.registrations.at(-1).count, 2);
  assert.equal(res.body.registrations.at(-2).count, 1);
  assert.equal(res.body.recentUsers[0].name, "Sam");
  assert.ok(pipeline[0].$facet.summary);
  assert.ok(pipeline[0].$facet.registrations);
});

test("analytics returns a neutral error response when Mongo aggregation fails", async (t) => {
  const originalAggregate = User.aggregate;
  User.aggregate = async () => { throw new Error("database failure with private details"); };
  t.after(() => { User.aggregate = originalAggregate; });

  const res = responseRecorder();
  await getUserAnalytics({}, res);

  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, {
    message: "Unable to load dashboard analytics. Please try again.",
  });
  assert.equal(JSON.stringify(res.body).includes("private details"), false);
});
