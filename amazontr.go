// Package amazontr is an unofficial Amazon Türkiye API client.
//
// Search, browse best sellers and fetch product details (price, availability, ratings,
// specs) and customer reviews from Amazon Türkiye (amazon.com.tr).
//
// Not affiliated with Amazon Türkiye. Endpoint reference: https://maviapi.com/apis/amazon-com-tr
package amazontr

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

const (
	Version = "0.1.0"
	// DemoKey is the shared demo key a client uses when it is given no key.
	DemoKey = "mvk_test_playground_5f3c1a8d"
)

// Params are an endpoint's parameters by name. Those named in the endpoint's
// path go there, the rest in the query string.
type Params map[string]any

// Error is an error status answered by the API.
type Error struct {
	Status  int
	Code    string
	Message string
}

func (e *Error) Error() string { return fmt.Sprintf("%d %s: %s", e.Status, e.Code, e.Message) }

// Client calls the Amazon Türkiye API. Its fields may be changed after New.
type Client struct {
	APIKey     string
	BaseURL    string
	HTTPClient *http.Client
}

// New returns a client. With an empty apiKey it uses the MAVIAPI_API_KEY
// environment variable, then the shared demo key.
func New(apiKey string) *Client {
	if apiKey == "" {
		apiKey = os.Getenv("MAVIAPI_API_KEY")
	}
	if apiKey == "" {
		apiKey = DemoKey
	}
	root := os.Getenv("MAVIAPI_BASE_URL")
	if root == "" {
		root = "https://api.maviapi.com"
	}
	return &Client{
		APIKey:     apiKey,
		BaseURL:    strings.TrimRight(root, "/") + "/v1/sites/amazon-com-tr",
		HTTPClient: &http.Client{Timeout: 120 * time.Second},
	}
}

// Bestsellers: Ranked Amazon Türkiye best sellers for a department, 50 per page.
//
// Only the first ~30 rows of a page carry title, image, price (TRY), rating and rating
// count; the rest carry rank and ASIN only (other fields null), so call
// /products/{asin} for those.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - category (string): department slug, e.g. "electronics", "kitchen", "books". One
//     of: electronics, computers, home, kitchen, home-improvement, garden, beauty,
//     hpc, apparel, baby-products, books, toys, videogames, sporting-goods,
//     automotive, office-products, pet-supplies, grocery, musical-instruments,
//     gift-cards
//   - page (integer): 1 = ranks 1-50, 2 = ranks 51-100
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) Bestsellers(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/bestsellers", params)
}

// Deals: Current deals from Amazon Türkiye's "Günün Fırsatları" (Today's Deals) page, 30 per
// page in the site's order.
//
// Prices are in TRY and the previous price is null when the site shows none. The
// expiration time (Europe/Istanbul offset) is set only for deals that show a
// countdown. Seller is not shown on the deals page: call /products/{asin} for seller
// and stock text. Also returns whether a next page exists and fetched_at, the moment
// the data was read.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - category (string): department to list deals for, "all" for every department. One
//     of: all, garden, baby, computers, electronics, pet-supplies, home, grocery,
//     beauty, books, fashion, kitchen, musical-instruments, office-products,
//     automotive, toys, health, sports, videogames, home-improvement
//   - page (integer): result page, starting at 1 (30 deals per page)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) Deals(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/deals", params)
}

// Explore: A search result page or a best-seller page with full product detail (and optionally
// top reviews) attached to the top items.
//
// Sponsored results are left out of a search. Detail has the same fields as
// /products/{asin}, reviews (up to 10) the same as /products/{asin}/reviews. Items
// beyond the top N have detail null. Best-seller items come in rank order, so position
// is the best-seller rank.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - kind (string): "search" (uses q, category, sort, page) or "bestsellers" (uses
//     category, page). One of: search, bestsellers
//   - q (string): search text (kind=search)
//   - category (string): search department alias (kind=search, default all) or
//     best-seller department (kind=bestsellers, default electronics)
//   - sort (string): relevance, price-asc, price-desc, rating, newest, bestsellers
//     (kind=search). One of: relevance, price-asc, price-desc, rating, newest,
//     bestsellers
//   - page (integer): source page; for bestsellers 1 = ranks 1-50, 2 = ranks 51-100
//   - details (integer): how many top items get full product detail (0-5)
//   - reviews (boolean): include up to 10 top reviews in each detail
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) Explore(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/explore", params)
}

// ProductsByAsin: Full detail for one Amazon Türkiye product by ASIN: price, rating, seller,
// availability, images and specs.
//
// Price fields are null when the product has no buy-box offer.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - asin (string, required): Amazon product id (10 characters; ISBN-10 for books),
//     e.g. "B0D22SCBFW"
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) ProductsByAsin(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/products/{asin}", params, "asin")
}

// ProductsReviewsByAsin: Top customer reviews shown on an Amazon Türkiye product page, usually 10-15.
//
// Turkish reviews come first, then top reviews from other Amazon countries. Also
// returns the product's total rating count.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - asin (string, required): Amazon product id (10 characters; ISBN-10 for books),
//     e.g. "B0D22SCBFW"
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) ProductsReviewsByAsin(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/products/{asin}/reviews", params, "asin")
}

// Search: Amazon Türkiye products matching a keyword, one site result page at a time, in the
// site's order.
//
// A page is usually 48 organic rows plus up to ~12 sponsored placements (flagged),
// each ASIN once. Prices are TRY. Also returns the site's total-results text and
// whether a next page exists.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - q (string): search text
//   - category (string): department search alias; "aps" = all departments. One of:
//     aps, electronics, computers, home, kitchen, garden, baby, pets, grocery,
//     stripbooks, beauty, fashion, mi, office-products, automotive, toys, videogames,
//     hpc, sports, diy, warehouse-deals
//   - sort (string): relevance, price-asc, price-desc, rating (average customer
//     review), newest, bestsellers. One of: relevance, price-asc, price-desc, rating,
//     newest, bestsellers
//   - min_price (string): minimum price in TRY (optional)
//   - max_price (string): maximum price in TRY (optional)
//   - page (integer): result page on the site, starting at 1
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) Search(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/search", params)
}

func (c *Client) get(ctx context.Context, path string, params Params, required ...string) (json.RawMessage, error) {
	for _, name := range required {
		if params[name] == nil {
			return nil, fmt.Errorf("missing required parameter: %s", name)
		}
	}
	query := url.Values{}
	for name, value := range params {
		if value == nil {
			continue
		}
		text := fmt.Sprint(value)
		if token := "{" + name + "}"; strings.Contains(path, token) {
			path = strings.ReplaceAll(path, token, url.PathEscape(text))
		} else {
			query.Set(name, text)
		}
	}
	target := c.BaseURL + path
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+c.APIKey)
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "amazon-tr-unofficial-sdk/0.1.0 (go)")
	res, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		return nil, err
	}
	if res.StatusCode >= 400 {
		failure := &Error{Status: res.StatusCode, Code: "http_error", Message: string(body)}
		var detail struct{ Error, Message string }
		if json.Unmarshal(body, &detail) == nil && detail.Error != "" {
			failure.Code, failure.Message = detail.Error, detail.Message
		}
		return nil, failure
	}
	return body, nil
}
