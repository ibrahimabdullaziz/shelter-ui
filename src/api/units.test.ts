import AxiosMockAdapter from "axios-mock-adapter";
import { afterEach, describe, expect, it } from "vitest";
import client from "./client";
import { listUnits } from "./units";

const mock = new AxiosMockAdapter(client);

afterEach(() => mock.reset());

describe("listUnits", () => {
  it("returns the units together with the paging info", async () => {
    mock.onGet("/api/units").reply((config) => {
      expect(config.params).toEqual({ page: 2, limit: 12, cityId: "city-1" });
      return [
        200,
        {
          status: 200,
          message: "units listed",
          data: [{ id: "unit-1", title: "Sunset villa" }],
          meta: { total: 13, page: 2, limit: 12, totalPages: 2 },
        },
      ];
    });

    const result = await listUnits({ page: 2, limit: 12, cityId: "city-1" });

    expect(result.units).toEqual([{ id: "unit-1", title: "Sunset villa" }]);
    expect(result.meta).toEqual({ total: 13, page: 2, limit: 12, totalPages: 2 });
  });

  it("still works when the server sends no paging info", async () => {
    mock.onGet("/api/units").reply(200, { status: 200, message: "ok", data: [] });

    await expect(listUnits()).resolves.toEqual({ units: [], meta: undefined });
  });
});
