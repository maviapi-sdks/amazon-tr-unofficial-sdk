// Unofficial Amazon Türkiye API client for .NET.
// Not affiliated with Amazon Türkiye. Endpoint reference: https://maviapi.com/apis/amazon-com-tr

using System.Globalization;
using System.Net.Http.Headers;
using System.Text.Json;

namespace AmazonTrSdk;

/// <summary>An error status answered by the API.</summary>
public class ApiError : Exception
{
    public int Status { get; }
    public string Code { get; }

    public ApiError(int status, string code, string message) : base($"{status} {code}: {message}")
    {
        Status = status;
        Code = code;
    }
}

public class AmazonTrClient
{
    public const string DemoKey = "mvk_test_playground_5f3c1a8d";

    private readonly string _apiKey;
    private readonly string _baseUrl;
    private readonly HttpClient _http;

    /// <summary>
    /// With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
    /// shared demo key.
    /// </summary>
    public AmazonTrClient(string? apiKey = null, string? baseUrl = null, HttpClient? http = null)
    {
        _apiKey = First(apiKey, Environment.GetEnvironmentVariable("MAVIAPI_API_KEY"), DemoKey);
        var root = First(baseUrl, Environment.GetEnvironmentVariable("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        _baseUrl = root.TrimEnd('/') + "/v1/sites/amazon-com-tr";
        _http = http ?? new HttpClient { Timeout = TimeSpan.FromSeconds(120) };
    }

    // Ranked Amazon Türkiye best sellers for a department, 50 per page.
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
    //   category (string): department slug, e.g. "electronics", "kitchen", "books". One
    //     of: electronics, computers, home, kitchen, home-improvement, garden, beauty,
    //     hpc, apparel, baby-products, books, toys, videogames, sporting-goods,
    //     automotive, office-products, pet-supplies, grocery, musical-instruments,
    //     gift-cards
    //   page (integer): 1 = ranks 1-50, 2 = ranks 51-100
    //   limit (integer): Rows in one page, 1 to 200 (default 50)
    //   offset (integer): Rows to skip before the page starts (default 0)
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> BestsellersAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/bestsellers", parameters, cancellationToken);

    // Current deals from Amazon Türkiye's "Günün Fırsatları" (Today's Deals) page, 30 per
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
    //   category (string): department to list deals for, "all" for every department. One
    //     of: all, garden, baby, computers, electronics, pet-supplies, home, grocery,
    //     beauty, books, fashion, kitchen, musical-instruments, office-products,
    //     automotive, toys, health, sports, videogames, home-improvement
    //   page (integer): result page, starting at 1 (30 deals per page)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> DealsAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/deals", parameters, cancellationToken);

    // A search result page or a best-seller page with full product detail (and optionally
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
    //   kind (string): "search" (uses q, category, sort, page) or "bestsellers" (uses
    //     category, page). One of: search, bestsellers
    //   q (string): search text (kind=search)
    //   category (string): search department alias (kind=search, default all) or
    //     best-seller department (kind=bestsellers, default electronics)
    //   sort (string): relevance, price-asc, price-desc, rating, newest, bestsellers
    //     (kind=search). One of: relevance, price-asc, price-desc, rating, newest,
    //     bestsellers
    //   page (integer): source page; for bestsellers 1 = ranks 1-50, 2 = ranks 51-100
    //   details (integer): how many top items get full product detail (0-5)
    //   reviews (boolean): include up to 10 top reviews in each detail
    //   limit (integer): Rows in one page, 1 to 200 (default 50)
    //   offset (integer): Rows to skip before the page starts (default 0)
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> ExploreAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/explore", parameters, cancellationToken);

    // Full detail for one Amazon Türkiye product by ASIN: price, rating, seller,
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
    //   asin (string, required): Amazon product id (10 characters; ISBN-10 for books),
    //     e.g. "B0D22SCBFW"
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> ProductsByAsinAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/products/{asin}", parameters, cancellationToken, "asin");

    // Top customer reviews shown on an Amazon Türkiye product page, usually 10-15.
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
    //   asin (string, required): Amazon product id (10 characters; ISBN-10 for books),
    //     e.g. "B0D22SCBFW"
    //   limit (integer): Rows in one page, 1 to 200 (default 50)
    //   offset (integer): Rows to skip before the page starts (default 0)
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> ProductsReviewsByAsinAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/products/{asin}/reviews", parameters, cancellationToken, "asin");

    // Amazon Türkiye products matching a keyword, one site result page at a time, in the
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
    //   q (string): search text
    //   category (string): department search alias; "aps" = all departments. One of:
    //     aps, electronics, computers, home, kitchen, garden, baby, pets, grocery,
    //     stripbooks, beauty, fashion, mi, office-products, automotive, toys, videogames,
    //     hpc, sports, diy, warehouse-deals
    //   sort (string): relevance, price-asc, price-desc, rating (average customer
    //     review), newest, bestsellers. One of: relevance, price-asc, price-desc, rating,
    //     newest, bestsellers
    //   min_price (string): minimum price in TRY (optional)
    //   max_price (string): maximum price in TRY (optional)
    //   page (integer): result page on the site, starting at 1
    //   limit (integer): Rows in one page, 1 to 200 (default 50)
    //   offset (integer): Rows to skip before the page starts (default 0)
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> SearchAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/search", parameters, cancellationToken);

    private static string First(params string?[] values) => values.First(value => !string.IsNullOrEmpty(value))!;

    private async Task<JsonElement> GetAsync(string path, IDictionary<string, object?> parameters, CancellationToken cancellationToken, params string[] required)
    {
        foreach (var name in required)
        {
            if (!parameters.TryGetValue(name, out var given) || given is null)
            {
                throw new ArgumentException($"Missing required parameter: {name}");
            }
        }
        var query = new List<string>();
        foreach (var (name, value) in parameters)
        {
            if (value is null)
            {
                continue;
            }
            var text = value switch
            {
                bool flag => flag ? "true" : "false",
                IFormattable number => number.ToString(null, CultureInfo.InvariantCulture),
                _ => value.ToString() ?? "",
            };
            var token = "{" + name + "}";
            if (path.Contains(token))
            {
                path = path.Replace(token, Uri.EscapeDataString(text));
            }
            else
            {
                query.Add(Uri.EscapeDataString(name) + "=" + Uri.EscapeDataString(text));
            }
        }
        var url = _baseUrl + path + (query.Count > 0 ? "?" + string.Join("&", query) : "");
        using var request = new HttpRequestMessage(HttpMethod.Get, url);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _apiKey);
        request.Headers.Accept.ParseAdd("application/json");
        request.Headers.UserAgent.ParseAdd("amazon-tr-unofficial-sdk/0.1.0 (csharp)");
        using var response = await _http.SendAsync(request, cancellationToken);
        var body = await response.Content.ReadAsStringAsync(cancellationToken);
        JsonElement? data = null;
        try
        {
            using var document = JsonDocument.Parse(body);
            data = document.RootElement.Clone();
        }
        catch (JsonException)
        {
        }
        if (response.IsSuccessStatusCode && data is JsonElement result)
        {
            return result;
        }
        string Field(string name, string fallback) =>
            data is { ValueKind: JsonValueKind.Object } detail && detail.TryGetProperty(name, out var field) && field.ValueKind == JsonValueKind.String
                ? field.GetString()!
                : fallback;
        throw new ApiError((int)response.StatusCode, Field("error", "http_error"), Field("message", body.Length > 200 ? body[..200] : body));
    }
}
