// Unofficial Amazon Türkiye API client for Java 11+.
// Not affiliated with Amazon Türkiye. Endpoint reference: https://maviapi.com/apis/amazon-com-tr

package com.maviapi.amazontr;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/** Amazon Türkiye API client. Every method returns the response body: a JSON document. */
public class AmazonTrClient {
    public static final String DEMO_KEY = "mvk_test_playground_5f3c1a8d";

    /** An error status answered by the API. Its body is a JSON object with "error" and "message". */
    public static class ApiError extends RuntimeException {
        private final int status;
        private final String body;

        public ApiError(int status, String body) {
            super(status + ": " + body);
            this.status = status;
            this.body = body;
        }

        public int getStatus() {
            return status;
        }

        public String getBody() {
            return body;
        }
    }

    private final String apiKey;
    private final String baseUrl;
    private final HttpClient http = HttpClient.newHttpClient();

    /** Uses the MAVIAPI_API_KEY environment variable, then the shared demo key. */
    public AmazonTrClient() {
        this(null, null);
    }

    public AmazonTrClient(String apiKey) {
        this(apiKey, null);
    }

    public AmazonTrClient(String apiKey, String baseUrl) {
        this.apiKey = first(apiKey, System.getenv("MAVIAPI_API_KEY"), DEMO_KEY);
        String root = first(baseUrl, System.getenv("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        while (root.endsWith("/")) {
            root = root.substring(0, root.length() - 1);
        }
        this.baseUrl = root + "/v1/sites/amazon-com-tr";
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
    public String bestsellers(Map<String, Object> params) {
        return get("/bestsellers", params);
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
    public String deals(Map<String, Object> params) {
        return get("/deals", params);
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
    public String explore(Map<String, Object> params) {
        return get("/explore", params);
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
     *
     * Parameters:
     *   asin (string, required): Amazon product id (10 characters; ISBN-10 for books),
     *     e.g. "B0D22SCBFW"
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String productsByAsin(Map<String, Object> params) {
        return get("/products/{asin}", params, "asin");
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
    public String productsReviewsByAsin(Map<String, Object> params) {
        return get("/products/{asin}/reviews", params, "asin");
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
    public String search(Map<String, Object> params) {
        return get("/search", params);
    }

    private static String first(String... values) {
        for (String value : values) {
            if (value != null && !value.isEmpty()) {
                return value;
            }
        }
        return "";
    }

    private String get(String path, Map<String, Object> params, String... required) {
        for (String name : required) {
            if (params.get(name) == null) {
                throw new IllegalArgumentException("Missing required parameter: " + name);
            }
        }
        StringBuilder query = new StringBuilder();
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            if (entry.getValue() == null) {
                continue;
            }
            String token = "{" + entry.getKey() + "}";
            String text = URLEncoder.encode(String.valueOf(entry.getValue()), StandardCharsets.UTF_8);
            if (path.contains(token)) {
                path = path.replace(token, text.replace("+", "%20"));
            } else {
                query.append(query.length() == 0 ? "?" : "&")
                    .append(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8))
                    .append("=")
                    .append(text);
            }
        }
        HttpRequest request = HttpRequest.newBuilder(URI.create(baseUrl + path + query))
            .timeout(Duration.ofSeconds(120))
            .header("Authorization", "Bearer " + apiKey)
            .header("Accept", "application/json")
            .header("User-Agent", "amazon-tr-unofficial-sdk/0.1.0 (java)")
            .GET()
            .build();
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new ApiError(response.statusCode(), response.body());
            }
            return response.body();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
