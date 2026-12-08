export declare const DEMO_KEY: string;

export interface ClientOptions {
  /** Your maviapi API key. Default: the MAVIAPI_API_KEY environment variable, then the shared demo key. */
  apiKey?: string;
  baseUrl?: string;
  /** Milliseconds. Default 120000. */
  timeout?: number;
  fetch?: typeof fetch;
}

/** An error status answered by the API. */
export declare class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string);
}

export interface BestsellersParams {
  /**
   * department slug, e.g. "electronics", "kitchen", "books". One of: electronics,
   * computers, home, kitchen, home-improvement, garden, beauty, hpc, apparel,
   * baby-products, books, toys, videogames, sporting-goods, automotive, office-products,
   * pet-supplies, grocery, musical-instruments, gift-cards
   */
  "category"?: string;
  /**
   * 1 = ranks 1-50, 2 = ranks 51-100
   */
  "page"?: number;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface DealsParams {
  /**
   * department to list deals for, "all" for every department. One of: all, garden, baby,
   * computers, electronics, pet-supplies, home, grocery, beauty, books, fashion,
   * kitchen, musical-instruments, office-products, automotive, toys, health, sports,
   * videogames, home-improvement
   */
  "category"?: string;
  /**
   * result page, starting at 1 (30 deals per page)
   */
  "page"?: number;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface ExploreParams {
  /**
   * "search" (uses q, category, sort, page) or "bestsellers" (uses category, page). One
   * of: search, bestsellers
   */
  "kind"?: string;
  /**
   * search text (kind=search)
   */
  "q"?: string;
  /**
   * search department alias (kind=search, default all) or best-seller department
   * (kind=bestsellers, default electronics)
   */
  "category"?: string;
  /**
   * relevance, price-asc, price-desc, rating, newest, bestsellers (kind=search). One of:
   * relevance, price-asc, price-desc, rating, newest, bestsellers
   */
  "sort"?: string;
  /**
   * source page; for bestsellers 1 = ranks 1-50, 2 = ranks 51-100
   */
  "page"?: number;
  /**
   * how many top items get full product detail (0-5)
   */
  "details"?: number;
  /**
   * include up to 10 top reviews in each detail
   */
  "reviews"?: boolean;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface ProductsByAsinParams {
  /**
   * Amazon product id (10 characters; ISBN-10 for books), e.g. "B0D22SCBFW"
   */
  "asin": string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface ProductsReviewsByAsinParams {
  /**
   * Amazon product id (10 characters; ISBN-10 for books), e.g. "B0D22SCBFW"
   */
  "asin": string;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface SearchParams {
  /**
   * search text
   */
  "q"?: string;
  /**
   * department search alias; "aps" = all departments. One of: aps, electronics,
   * computers, home, kitchen, garden, baby, pets, grocery, stripbooks, beauty, fashion,
   * mi, office-products, automotive, toys, videogames, hpc, sports, diy, warehouse-deals
   */
  "category"?: string;
  /**
   * relevance, price-asc, price-desc, rating (average customer review), newest,
   * bestsellers. One of: relevance, price-asc, price-desc, rating, newest, bestsellers
   */
  "sort"?: string;
  /**
   * minimum price in TRY (optional)
   */
  "min_price"?: string;
  /**
   * maximum price in TRY (optional)
   */
  "max_price"?: string;
  /**
   * result page on the site, starting at 1
   */
  "page"?: number;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export declare class AmazonTrClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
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
   *
   * Parameters:
   *   category (string): department slug, e.g. "electronics", "kitchen", "books". One
   *     of: electronics, computers, home, kitchen, home-improvement, garden, beauty,
   *     hpc, apparel, baby-products, books, toys, videogames, sporting-goods,
   *     automotive, office-products, pet-supplies, grocery, musical-instruments,
   *     gift-cards
   *   page (integer): 1 = ranks 1-50, 2 = ranks 51-100
   *   limit (integer): Rows in one page, 1 to 200 (default 50)
   *   offset (integer): Rows to skip before the page starts (default 0)
   *   fields (string): Row fields to keep in a list answer, comma separated (at most
   *     50). A dot reaches into an object, or into each object of an array (venue.city).
   *     A name no row has is a 400 that lists the fields a row has
   *   cursor (string): pagination.next_cursor of the previous page, sent with the same
   *     other params: the next page of the same stored copy of the list, so a walk never
   *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
   *     for other params is 400 invalid_cursor; a copy that is gone is 410
   *     cursor_expired (start again without cursor)
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  bestsellers(params?: BestsellersParams): Promise<Record<string, any>>;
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
   *
   * Parameters:
   *   category (string): department to list deals for, "all" for every department. One
   *     of: all, garden, baby, computers, electronics, pet-supplies, home, grocery,
   *     beauty, books, fashion, kitchen, musical-instruments, office-products,
   *     automotive, toys, health, sports, videogames, home-improvement
   *   page (integer): result page, starting at 1 (30 deals per page)
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  deals(params?: DealsParams): Promise<Record<string, any>>;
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
   *
   * Parameters:
   *   kind (string): "search" (uses q, category, sort, page) or "bestsellers" (uses
   *     category, page). One of: search, bestsellers
   *   q (string): search text (kind=search)
   *   category (string): search department alias (kind=search, default all) or
   *     best-seller department (kind=bestsellers, default electronics)
   *   sort (string): relevance, price-asc, price-desc, rating, newest, bestsellers
   *     (kind=search). One of: relevance, price-asc, price-desc, rating, newest,
   *     bestsellers
   *   page (integer): source page; for bestsellers 1 = ranks 1-50, 2 = ranks 51-100
   *   details (integer): how many top items get full product detail (0-5)
   *   reviews (boolean): include up to 10 top reviews in each detail
   *   limit (integer): Rows in one page, 1 to 200 (default 50)
   *   offset (integer): Rows to skip before the page starts (default 0)
   *   fields (string): Row fields to keep in a list answer, comma separated (at most
   *     50). A dot reaches into an object, or into each object of an array (venue.city).
   *     A name no row has is a 400 that lists the fields a row has
   *   cursor (string): pagination.next_cursor of the previous page, sent with the same
   *     other params: the next page of the same stored copy of the list, so a walk never
   *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
   *     for other params is 400 invalid_cursor; a copy that is gone is 410
   *     cursor_expired (start again without cursor)
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  explore(params?: ExploreParams): Promise<Record<string, any>>;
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
   *
   * Parameters:
   *   asin (string, required): Amazon product id (10 characters; ISBN-10 for books),
   *     e.g. "B0D22SCBFW"
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  productsByAsin(params: ProductsByAsinParams): Promise<Record<string, any>>;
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
   *
   * Parameters:
   *   asin (string, required): Amazon product id (10 characters; ISBN-10 for books),
   *     e.g. "B0D22SCBFW"
   *   limit (integer): Rows in one page, 1 to 200 (default 50)
   *   offset (integer): Rows to skip before the page starts (default 0)
   *   fields (string): Row fields to keep in a list answer, comma separated (at most
   *     50). A dot reaches into an object, or into each object of an array (venue.city).
   *     A name no row has is a 400 that lists the fields a row has
   *   cursor (string): pagination.next_cursor of the previous page, sent with the same
   *     other params: the next page of the same stored copy of the list, so a walk never
   *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
   *     for other params is 400 invalid_cursor; a copy that is gone is 410
   *     cursor_expired (start again without cursor)
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  productsReviewsByAsin(params: ProductsReviewsByAsinParams): Promise<Record<string, any>>;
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
   *
   * Parameters:
   *   q (string): search text
   *   category (string): department search alias; "aps" = all departments. One of:
   *     aps, electronics, computers, home, kitchen, garden, baby, pets, grocery,
   *     stripbooks, beauty, fashion, mi, office-products, automotive, toys, videogames,
   *     hpc, sports, diy, warehouse-deals
   *   sort (string): relevance, price-asc, price-desc, rating (average customer
   *     review), newest, bestsellers. One of: relevance, price-asc, price-desc, rating,
   *     newest, bestsellers
   *   min_price (string): minimum price in TRY (optional)
   *   max_price (string): maximum price in TRY (optional)
   *   page (integer): result page on the site, starting at 1
   *   limit (integer): Rows in one page, 1 to 200 (default 50)
   *   offset (integer): Rows to skip before the page starts (default 0)
   *   fields (string): Row fields to keep in a list answer, comma separated (at most
   *     50). A dot reaches into an object, or into each object of an array (venue.city).
   *     A name no row has is a 400 that lists the fields a row has
   *   cursor (string): pagination.next_cursor of the previous page, sent with the same
   *     other params: the next page of the same stored copy of the list, so a walk never
   *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
   *     for other params is 400 invalid_cursor; a copy that is gone is 410
   *     cursor_expired (start again without cursor)
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  search(params?: SearchParams): Promise<Record<string, any>>;
}
