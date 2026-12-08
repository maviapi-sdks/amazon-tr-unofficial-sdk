// Unofficial Amazon Türkiye API client for JavaScript and TypeScript.
// Not affiliated with Amazon Türkiye. Endpoint reference: https://maviapi.com/apis/amazon-com-tr

export const DEMO_KEY = "mvk_test_playground_5f3c1a8d";

/** An error status answered by the API. */
export class ApiError extends Error {
  constructor(status, code, message) {
    super(`${status} ${code}: ${message}`);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export class AmazonTrClient {
  /**
   * With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
   * shared demo key.
   */
  constructor({ apiKey, baseUrl, timeout = 120_000, fetch: fetcher } = {}) {
    const env = globalThis.process?.env ?? {};
    this.apiKey = apiKey || env.MAVIAPI_API_KEY || DEMO_KEY;
    let root = baseUrl || env.MAVIAPI_BASE_URL || "https://api.maviapi.com";
    while (root.endsWith("/")) root = root.slice(0, -1);
    this.baseUrl = root + "/v1/sites/amazon-com-tr";
    this.timeout = timeout;
    this.fetch = fetcher ?? ((...args) => globalThis.fetch(...args));
  }

  /**
   * Ranked Amazon Türkiye best sellers for a department, 50 per page.
   *
   * Only the first ~30 rows of a page carry title, image, price (TRY), rating and rating
   * count; the rest carry rank and ASIN only (other fields null), so call
   * /products/{asin} for those.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  bestsellers(params = {}) {
    return this.request("/bestsellers", params, []);
  }

  /**
   * Current deals from Amazon Türkiye's "Günün Fırsatları" (Today's Deals) page, 30 per
   * page in the site's order.
   *
   * Prices are in TRY and the previous price is null when the site shows none. The
   * expiration time (Europe/Istanbul offset) is set only for deals that show a
   * countdown. Seller is not shown on the deals page: call /products/{asin} for seller
   * and stock text. Also returns whether a next page exists and fetched_at, the moment
   * the data was read.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  deals(params = {}) {
    return this.request("/deals", params, []);
  }

  /**
   * A search result page or a best-seller page with full product detail (and optionally
   * top reviews) attached to the top items.
   *
   * Sponsored results are left out of a search. Detail has the same fields as
   * /products/{asin}, reviews (up to 10) the same as /products/{asin}/reviews. Items
   * beyond the top N have detail null. Best-seller items come in rank order, so position
   * is the best-seller rank.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  explore(params = {}) {
    return this.request("/explore", params, []);
  }

  /**
   * Full detail for one Amazon Türkiye product by ASIN: price, rating, seller,
   * availability, images and specs.
   *
   * Price fields are null when the product has no buy-box offer.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  productsByAsin(params) {
    return this.request("/products/{asin}", params, ["asin"]);
  }

  /**
   * Top customer reviews shown on an Amazon Türkiye product page, usually 10-15.
   *
   * Turkish reviews come first, then top reviews from other Amazon countries. Also
   * returns the product's total rating count.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  productsReviewsByAsin(params) {
    return this.request("/products/{asin}/reviews", params, ["asin"]);
  }

  /**
   * Amazon Türkiye products matching a keyword, one site result page at a time, in the
   * site's order.
   *
   * A page is usually 48 organic rows plus up to ~12 sponsored placements (flagged),
   * each ASIN once. Prices are TRY. Also returns the site's total-results text and
   * whether a next page exists.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  search(params = {}) {
    return this.request("/search", params, []);
  }

  /** GET one endpoint path. Parameters named in the path go there, the rest in the query. */
  async request(path, params = {}, required = []) {
    for (const name of required) {
      if (params[name] == null) throw new TypeError(`Missing required parameter: ${name}`);
    }
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) {
      if (value == null) continue;
      const token = `{${name}}`;
      if (path.includes(token)) path = path.replace(token, encodeURIComponent(String(value)));
      else query.set(name, String(value));
    }
    const search = query.toString();
    const response = await this.fetch(this.baseUrl + path + (search ? `?${search}` : ""), {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        Accept: "application/json",
        "User-Agent": "amazon-tr-unofficial-sdk/0.1.0 (javascript)",
      },
      signal: AbortSignal.timeout(this.timeout),
    });
    const text = await response.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {}
    if (!response.ok) {
      throw new ApiError(response.status, body?.error ?? "http_error", body?.message ?? text.slice(0, 200));
    }
    return body;
  }
}
