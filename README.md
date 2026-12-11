# Amazon Türkiye Unofficial SDK

Unofficial **Amazon Türkiye API** client for Python, JavaScript/TypeScript, Go, PHP, Ruby, Java and C#. Search, browse best sellers and fetch product details (price, availability, ratings, specs) and customer reviews from Amazon Türkiye (amazon.com.tr).

- **6 endpoints**, each returning JSON, with one method per endpoint in every language.
- **Works with no setup.** With no key, a client uses a shared demo key (30 requests a minute and 300 a day per network).
- **Your own key lifts the limit.** [Create a free key](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-amazon-com-tr): a 7-day trial with 5,000 credits, no card.
- **Kept working.** The API is hosted by [maviapi](https://maviapi.com/apis/amazon-com-tr?utm_source=github&utm_medium=readme&utm_campaign=sdk-amazon-com-tr), which monitors it and repairs it when the website changes.

> This project is not affiliated with, endorsed by or sponsored by Amazon Türkiye (amazon.com.tr). All trademarks belong to their owners.

## Quick start

### Python

```bash
pip install "git+https://github.com/maviapi-sdks/amazon-tr-unofficial-sdk#subdirectory=python"
```

```python
from amazon_tr_sdk import AmazonTrClient

client = AmazonTrClient()  # or AmazonTrClient("mvk_live_...")
result = client.search(q="kulaklık")
print(result)
```

### JavaScript / TypeScript

```bash
npm install github:maviapi-sdks/amazon-tr-unofficial-sdk
```

```javascript
import { AmazonTrClient } from "amazon-tr-unofficial-sdk";

const client = new AmazonTrClient(); // or new AmazonTrClient({ apiKey: "mvk_live_..." })
const result = await client.search({ q: "kulaklık" });
console.log(result);
```

### Go

```bash
go get github.com/maviapi-sdks/amazon-tr-unofficial-sdk
```

```go
package main

import (
	"context"
	"fmt"
	"log"

	amazontr "github.com/maviapi-sdks/amazon-tr-unofficial-sdk"
)

func main() {
	client := amazontr.New("") // or amazontr.New("mvk_live_...")
	result, err := client.Search(context.Background(), amazontr.Params{"q": "kulaklık"})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(result))
}
```

### PHP

```bash
composer config repositories.amazon-tr-unofficial-sdk vcs https://github.com/maviapi-sdks/amazon-tr-unofficial-sdk
composer require maviapi-sdks/amazon-tr-unofficial-sdk:dev-main
```

```php
<?php

require 'vendor/autoload.php';

use AmazonTrSdk\AmazonTrClient;

$client = new AmazonTrClient(); // or new AmazonTrClient('mvk_live_...')
$result = $client->search(q: 'kulaklık');
print_r($result);
```

### Ruby

```ruby
# Gemfile
gem "amazon_tr_sdk", git: "https://github.com/maviapi-sdks/amazon-tr-unofficial-sdk", branch: "main"
```

```ruby
require "amazon_tr_sdk"

client = AmazonTrSdk::Client.new # or AmazonTrSdk::Client.new(api_key: "mvk_live_...")
result = client.search(q: "kulaklık")
puts result
```

### Java

```xml
<!-- pom.xml: the JitPack repository, then the dependency -->
<repository>
  <id>jitpack.io</id>
  <url>https://jitpack.io</url>
</repository>

<dependency>
  <groupId>com.github.maviapi-sdks</groupId>
  <artifactId>amazon-tr-unofficial-sdk</artifactId>
  <version>main-SNAPSHOT</version>
</dependency>
```

The client is one file with no dependencies, so you can also copy [`AmazonTrClient.java`](java/src/main/java/com/maviapi/amazontr/AmazonTrClient.java) into your project.

```java
import com.maviapi.amazontr.AmazonTrClient;
import java.util.Map;

public class Example {
    public static void main(String[] args) {
        AmazonTrClient client = new AmazonTrClient(); // or new AmazonTrClient("mvk_live_...")
        String json = client.search(Map.of("q", "kulaklık"));
        System.out.println(json);
    }
}
```

### C#

```bash
git clone https://github.com/maviapi-sdks/amazon-tr-unofficial-sdk
dotnet add reference amazon-tr-unofficial-sdk/csharp/AmazonTrSdk.csproj
```

The client is one file with no dependencies, so you can also copy [`AmazonTrClient.cs`](csharp/AmazonTrClient.cs) into your project.

```csharp
using AmazonTrSdk;

var client = new AmazonTrClient(); // or new AmazonTrClient("mvk_live_...")
var result = await client.SearchAsync(new Dictionary<string, object?> { ["q"] = "kulaklık" });
Console.WriteLine(result);
```

## Endpoints

| Endpoint | What it returns | Credits per call |
|---|---|---|
| [`GET /bestsellers`](#get-bestsellers) | Ranked Amazon Türkiye best sellers for a department, 50 per page. | 5 |
| [`GET /deals`](#get-deals) | Current deals from Amazon Türkiye's "Günün Fırsatları" (Today's Deals) page, 30 per page in the site's order. | 5 |
| [`GET /explore`](#get-explore) | A search result page or a best-seller page with full product detail (and optionally top reviews) attached to the top items. | 5 |
| [`GET /products/{asin}`](#get-productsasin) | Full detail for one Amazon Türkiye product by ASIN: price, rating, seller, availability, images and specs. | 5 |
| [`GET /products/{asin}/reviews`](#get-productsasinreviews) | Top customer reviews shown on an Amazon Türkiye product page, usually 10-15. | 5 |
| [`GET /search`](#get-search) | Amazon Türkiye products matching a keyword, one site result page at a time, in the site's order. | 5 |

Try each one in the browser on the [Amazon Türkiye API page](https://maviapi.com/apis/amazon-com-tr?utm_source=github&utm_medium=readme&utm_campaign=sdk-amazon-com-tr).

## Authentication

A client takes the key you give it. With none, it reads the `MAVIAPI_API_KEY` environment variable, and then uses the shared demo key (30 requests a minute and 300 a day per network). To get your own, [sign up](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-amazon-com-tr) and create a key on the [keys page](https://maviapi.com/dashboard/keys). A successful request uses the credits its endpoint lists; a failed request is free. Plans are on the [pricing page](https://maviapi.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=sdk-amazon-com-tr).

## Errors

A request the API answers with an error status raises an `ApiError` (in Go, returns an `*Error`) with the HTTP status, a machine-readable code and a message. In Java it carries the status and the response body.

| Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | A parameter is missing or cannot be used (`bad_request`), or, with the `x-maviapi-strict: 1` request header, a query param the operation does not take was sent (`unknown_param`, with the names in `params`). |
| 401 | `missing_api_key` | No API key was sent, or the key is invalid or revoked (`missing_api_key`, `invalid_api_key`). |
| 402 | `credit_limit_reached` | The plan's credits for this period are used up. |
| 403 | `account_banned` | The account that owns the key is suspended. |
| 410 | `cursor_expired` | The stored copy of the list this cursor walks is gone. Start the list again without cursor. |
| 429 | `rate_limited` | Too many requests for this key (`rate_limited`), or too many at once for its plan (`concurrency_limited`). Wait the number of seconds in `Retry-After`. |
| 502 | `scrape_failed` | The source site could not be read this time. Retrying later usually works. |

## Endpoint reference

Base URL: `https://api.maviapi.com/v1/sites/amazon-com-tr`. API version 2026-12-11. The same contract is in [`openapi.json`](openapi.json).

### `GET /bestsellers`

Ranked Amazon Türkiye best sellers for a department, 50 per page.

Only the first ~30 rows of a page carry title, image, price (TRY), rating and rating count; the rest carry rank and ASIN only (other fields null), so call /products/{asin} for those.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `bestsellers` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Bestsellers` (Go) · `BestsellersAsync` (C#)

Parameters:

- `category` (string, optional): department slug, e.g. "electronics", "kitchen", "books". One of: `electronics`, `computers`, `home`, `kitchen`, `home-improvement`, `garden`, `beauty`, `hpc`, `apparel`, `baby-products`, `books`, `toys`, `videogames`, `sporting-goods`, `automotive`, `office-products`, `pet-supplies`, `grocery`, `musical-instruments`, `gift-cards`. Example: `electronics`.
- `page` (integer, optional): 1 = ranks 1-50, 2 = ranks 51-100. Example: `1`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "category": "electronics",
    "page": 1,
    "count": 50,
    "products": [
      {
        "rank": 1,
        "asin": "B0FCMXRWX5",
        "title": "URUCHI iPhone 18 Pro / 17 Pro İle Uyumlu PREMIUM Hizalama Aparatlı ve Takılırken Camın Altında Kesinlikle Toz Bırakmayan Darbelere Karşı Ekstra Güçlü HD Ekran Koruyucu Cam",
        "url": "https://www.amazon.com.tr/dp/B0FCMXRWX5",
        "image": "https://images-eu.ssl-images-amazon.com/images/I/813nLWCz3oL._AC_UL300_SR300,200_.jpg",
        "price": 300,
        "currency": "TRY",
        "rating": 4.1,
        "rating_count": 3985
      }
    ],
    "pagination": {
      "count": 50,
      "has_more": true,
      "next_cursor": "WzEsImUxOWUzOGU1IixudWxsLDAseyJwYWdlIjoyfV0"
    },
    "fetched_at": "2026-12-11T00:14:44.601Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /deals`

Current deals from Amazon Türkiye's "Günün Fırsatları" (Today's Deals) page, 30 per page in the site's order.

Prices are in TRY and the previous price is null when the site shows none. The expiration time (Europe/Istanbul offset) is set only for deals that show a countdown. Seller is not shown on the deals page: call /products/{asin} for seller and stock text. Also returns whether a next page exists and fetched_at, the moment the data was read.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `deals` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Deals` (Go) · `DealsAsync` (C#)

Parameters:

- `category` (string, optional): department to list deals for, "all" for every department. One of: `all`, `garden`, `baby`, `computers`, `electronics`, `pet-supplies`, `home`, `grocery`, `beauty`, `books`, `fashion`, `kitchen`, `musical-instruments`, `office-products`, `automotive`, `toys`, `health`, `sports`, `videogames`, `home-improvement`. Example: `all`.
- `page` (integer, optional): result page, starting at 1 (30 deals per page). Example: `1`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "category": "all",
    "page": 1,
    "page_size": 30,
    "fetched_at": "2026-12-02T13:01:00+03:00",
    "has_next_page": true,
    "count": 30,
    "deals": [
      {
        "position": 1,
        "asin": "B0CKLKFJGQ",
        "title": "Delonghi Magnifica Plus Otomatik Kahve Makinesi, 18 İçecek, ECAM322.70.SB | LatteCrema Hot Teknolojisi, Ekstra Shot Espresso Fonksiyonu, 18 Soğuk ve Sıcak İçecek, 4 Kullancı Profili",
        "url": "https://www.amazon.com.tr/dp/B0CKLKFJGQ",
        "image": "https://m.media-amazon.com/images/I/71UckHQvRRL.jpg",
        "price": 29999,
        "previous_price": null,
        "currency": "TRY",
        "discount_percent": null,
        "promotions": [
          "365 günün en düşük fiyatı"
        ],
        "prime_only": false,
        "price_label": "Fırsatın Fiyatı",
        "deal_id": "59913331",
        "deal_type": "BEST_DEAL",
        "deal_state": "AVAILABLE",
        "percent_claimed": null,
        "deal_ends_at": null,
        "rating": 4.1,
        "rating_count": 326,
        "department_ids": [
          "12466781031"
        ],
        "brand_id": "234070"
      }
    ],
    "pagination": {
      "count": 30,
      "has_more": true,
      "next_cursor": "WzEsIjQ3NjM0ZDFiIixudWxsLDAseyJwYWdlIjoyfV0"
    }
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /explore`

A search result page or a best-seller page with full product detail (and optionally top reviews) attached to the top items.

Sponsored results are left out of a search. Detail has the same fields as /products/{asin}, reviews (up to 10) the same as /products/{asin}/reviews. Items beyond the top N have detail null. Best-seller items come in rank order, so position is the best-seller rank.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `explore` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Explore` (Go) · `ExploreAsync` (C#)

Parameters:

- `kind` (string, optional): "search" (uses q, category, sort, page) or "bestsellers" (uses category, page). One of: `search`, `bestsellers`. Example: `search`.
- `q` (string, optional): search text (kind=search). Example: `airfryer`.
- `category` (string, optional): search department alias (kind=search, default all) or best-seller department (kind=bestsellers, default electronics).
- `sort` (string, optional): relevance, price-asc, price-desc, rating, newest, bestsellers (kind=search). One of: `relevance`, `price-asc`, `price-desc`, `rating`, `newest`, `bestsellers`. Example: `relevance`.
- `page` (integer, optional): source page; for bestsellers 1 = ranks 1-50, 2 = ranks 51-100. Example: `1`.
- `details` (integer, optional): how many top items get full product detail (0-5). Example: `3`.
- `reviews` (boolean, optional): include up to 10 top reviews in each detail. Example: `false`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "kind": "search",
    "query": "airfryer",
    "category": "aps",
    "sort": "relevance",
    "page": 1,
    "total_results_text": "3.000 üzeri sonuç arasından 1-48 arası gösteriliyor. Aranan ürün: \"airfryer\"",
    "total_results": 3000,
    "details": 3,
    "reviews": false,
    "count": 46,
    "items": [
      {
        "position": 1,
        "asin": "B0C6GYQ3WM",
        "title": "CONTİ CDF-401 FRİTO AİRFRYER YAĞSIZ FRİTÖZ (Beyaz)",
        "url": "https://www.amazon.com.tr/dp/B0C6GYQ3WM",
        "price": 1199,
        "rating": 4,
        "rating_count": 13,
        "image": "https://m.media-amazon.com/images/I/51dA-nkKxwL._AC_UL320_.jpg",
        "sponsored": false,
        "detail": {
          "asin": "B0C6GYQ3WM",
          "url": "https://www.amazon.com.tr/dp/B0C6GYQ3WM",
          "title": "CONTİ CDF-401 FRİTO AİRFRYER YAĞSIZ FRİTÖZ (Beyaz)",
          "brand": "Conti",
          "authors": [
            null
          ],
          "store_url": "https://www.amazon.com.tr/stores/Conti/page/3FEA8807-9178-4DC2-9885-344B9CA38A60",
          "price": 1199,
          "list_price": null,
          "discount_percent": null,
          "currency": "TRY",
          "availability": "Stokta var",
          "in_stock": true,
          "rating": 4,
          "rating_count": 13,
          "rating_histogram": {
            "1": 10,
            "2": 11,
            "3": 11,
            "4": null,
            "5": 68
          },
          "seller": "Electronika-AC",
          "ships_from": "Amazon",
          "best_seller_rank": "Mutfak Şu kategoride 205. sırada: (Mutfak Şu kategorideki En Popüler 100 Ürünü göster:) Sıcak Hava Fritözleri Şu kategoride 2. sırada:",
          "delivery": "ÜCRETSİZ teslimat 13 Aralık Pazar",
          "categories": [
            "Mutfak"
          ],
          "features": [
            "ŞIK TASARIM: Minimal ve modern görünümüyle mutfağınıza temiz bir estetik katar"
          ],
          "description": "Conti CDF-401 Frito Airfryer, şık tasarımıyla mutfağınıza modern ve temiz bir görünüm kazandırır. 2 litrelik kompakt haznesi, 1-2 kişilik porsiyonlar için ideal bir çözüm sunar; özellikle küçük mutfaklar, öğrenci evleri ve ofisler için mükemmel bir seçimdir. Sıcak hava teknolojisi sayesinde dışı çıtır, içi yumuşak lezzetler hazırlarken evinize ağır yağ kokusu sinmesini engeller. Mekanik kontrol düğmeleri ile kullanımı son derece kolaydır; 80°C ile 200°C arasında ayarlanabilen sıcaklık ve 0-30 dakika arasında ayarlanabilen zamanlayıcı sayesinde yemeklerinizi zahmetsizce pişirebilirsiniz. 1000 Watt gücüyle hızlı ve verimli bir pişirme deneyimi sunar. Yapışmaz haznesi su ve süngerle kolayca temizlenebilir, böylece temizlik süreci de pratik hale gelir. Karmaşık menülerle uğraşmadan, çevrilebilir düğmelerle anında pişirmeye başlayabilirsiniz.",
          "specs": {
            "Özellikleri": "Kokusuz Kızartma, Mekanik Sıcaklık Ayarı (80°c - 200°c), Mekanik Zaman Ayarı (0-30 Dakika), Yapışmaz Hazne, Yağsız Kızartma Teknolojisi",
            "Watt Çıkış Gücü": "1000 Vat",
            "Elektrik Gücü": "1000 watt",
            "Voltaj": "220 Volt",
            "Kontrol Yöntemi": "Basma Düğmesi",
            "Minimum Sıcaklık Ayarı": "80 Santigrat Derece",
            "Kumanda Türü": "Mekanik Döner Düğme (Zaman Ve Isı)",
            "Maksimum Sıcaklık Ayarı": "200 Santigrat Derece",
            "Ürün Boyutları D x G x Y": "21D x 28G x 26Y santimetre",
            "Kapasite": "2 Litre",
            "Boyut": "2 Litre",
            "Malzeme": "Abs Plastik, Paslanmaz Çelik Iç Aksamlar, Yapışmaz Kaplı Metal Hazne",
            "Yapışmaz Kaplamaya Sahiptir": "Evet",
            "Dış Malzeme": "Plastik",
            "Bulaşık makinesine dayanıklı mı?": "Hayır",
            "Ürün Bakım Talimatları": "Aşındırıcı Temizlik Malzemeleri Kullanmayın., Gövdeyi Nemli Bez Ile Silin; Suya Daldırmayın., Hazneyi Tamamen Kurutun Ve Ardından Cihaza Takın., Hazneyi Temizlemeden Önce Cihazın Fişini Çekin Ve Soğumasını Bekleyin., Yapışmaz Hazneyi Su Ve Süngerle Kolayca Temizleyin.",
            "İç Malzeme": "Yapışmaz Kaplı Metal Hazne",
            "Ürün İçin Önerilen Kullanım Alanları": "1-2 Kişilik Porsiyonlar Için Pişirme, Atıştırmalık Hazırlama, Hava Kızartma, Ofis Kullanımı, Patates Kızartması Hazırlama, Tavuk Ve Et Pişirme, Yağsız Kızartma, Öğrenci Evi Kullanımı",
            "Marka Adı": "Conti",
            "Model Adı": "Cdf-401 Frito",
            "Model Numarası": "Cdf-401",
            "Üretim Yılı": "2023",
            "Paket Sayısı": "1",
            "Öğelerin Sayısı": "1",
            "Yapılandırma": "Kompakt Masa Üstü",
            "Birim Sayısı": "1.0 Adet",
            "Üretici": "Conti",
            "Orijin Ülke": "Türkiye",
            "ASIN": "B0C6GYQ3WM",
            "Renk": "Beyaz",
            "Obs utan återkoppling, kommer vi att visa ”okänd”": "bilinmiyor",
            "Önemli Özellik": "Kokusuz Kızartma, Mekanik Sıcaklık Ayarı (80°c - 200°c), Mekanik Zaman Ayarı (0-30 Dakika), Yapışmaz Hazne, Yağsız Kızartma Teknolojisi Daha fazla göster",
            "Ürün Boyutları": "21D x 28G x 26Y santimetre"
          },
          "images": [
            "https://m.media-amazon.com/images/I/51dA-nkKxwL._AC_SL1000_.jpg"
          ],
          "variant_selection": "Beyaz"
        }
      }
    ],
    "pagination": {
      "count": 46,
      "has_more": true,
      "next_cursor": "WzEsIjhmYjc2OGM5IixudWxsLDAseyJwYWdlIjoyfV0"
    },
    "fetched_at": "2026-12-11T00:14:57.579Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /products/{asin}`

Full detail for one Amazon Türkiye product by ASIN: price, rating, seller, availability, images and specs.

Price fields are null when the product has no buy-box offer.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `products_by_asin` (Python, Ruby) · `productsByAsin` (JavaScript/TypeScript, PHP, Java) · `ProductsByAsin` (Go) · `ProductsByAsinAsync` (C#)

Parameters:

- `asin` (string, required, in the path): Amazon product id (10 characters; ISBN-10 for books), e.g. "B0D22SCBFW". Example: `B0D22SCBFW`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "asin": "B0D22SCBFW",
    "url": "https://www.amazon.com.tr/dp/B0D22SCBFW",
    "title": "Anker Soundcore K20i Kulak İçi Bluetooth Kulaklık, 36 Saat Çalma Süresi, Hızlı Şarj, ENC 2 Mikrofon, IPX5 Su Geçirmez, Mavi - A3994",
    "brand": "Soundcore",
    "authors": [
      null
    ],
    "store_url": "https://www.amazon.com.tr/stores/Ankersoundcore/page/6200E3D4-A906-4FFC-9290-5D3E8EB694C9",
    "price": 1275,
    "list_price": null,
    "discount_percent": null,
    "currency": "TRY",
    "availability": "Stokta var",
    "in_stock": true,
    "rating": 3.9,
    "rating_count": 4846,
    "rating_histogram": {
      "1": 14,
      "2": 6,
      "3": 9,
      "4": 17,
      "5": 54
    },
    "seller": "Anker Türkiye Resmi Mağazası",
    "ships_from": "Amazon",
    "best_seller_rank": "Elektronik Şu kategoride 987. sırada: (Elektronik Şu kategorideki En Popüler 100 Ürünü göster:) Kulak Üstü Kulaklıklar Şu kategoride 41. sırada:",
    "delivery": "ÜCRETSİZ teslimat 13 Aralık Pazar",
    "categories": [
      "Elektronik"
    ],
    "features": [
      "Kesintisiz Müzik Deneyimi: Soundcore K20i şarj kutusu ile 36 saate kadar müziğin keyfini çıkarın. Sadece 10 dakikalık hızlı şarj ile 5 saatlik çalma süresi ile müziğiniz her an sizinle."
    ],
    "description": null,
    "specs": {
      "Marka Adı": "Soundcore",
      "Model Numarası": "A3994",
      "Model Adı": "A3994",
      "Dahil Olan Bileşenler": "Kablosuz Şarj Kutusu, Kulaklık Süngeri",
      "Yaş Aralığı Açıklaması": "Yetişkin",
      "Orijin Ülke": "Çin",
      "Garanti Bilgileri": "24",
      "Ambalaj Türü": "FFP",
      "Öğelerin Sayısı": "1",
      "Seri Numarası": "20",
      "UPC": "194644039042 194644057091",
      "Takım Adı": "KULAKLIKLAR",
      "Nesil": "54 EU",
      "Paket Sayısı": "1",
      "Üretici": "Anker Soundcore",
      "İmzalı": "Hayır",
      "Parça Numarası": "A3994",
      "ASIN": "B0D22SCBFW",
      "Kulaklığın kulağa yerleşimi": "Kulak İçi",
      "Kulaklık Form Faktörü": "Kulak İçinde",
      "Kulaklık Şekli": "Açılı kulak kancası veya kanat",
      "Renk": "Mavi",
      "Tasarım Adı": "Yarı kulak içi",
      "Taşıma Kutusu Rengi": "Mavi",
      "Ürünün Ağırlığı": "0.1 Pound",
      "Taşıma Kutusu Uzunluğu": "58.9 Milimetre",
      "Taşıma Kutusu Genişliği": "44.8 Milimetre",
      "Taşıma Kutusu Yüksekliği": "26.3 Milimetre",
      "Taşıma Kutusu Ağırlığı": "36 Gram",
      "Birim Sayısı": "2 birim",
      "Empedans": "16 Ohm",
      "Ses Kontrolü": "Çevresel Gürültü Önleme",
      "Ses Sürücüsü Türü": "Dinamik Sürücü",
      "Ses Gecikme Süresi": "260 Milisaniye",
      "Ses Sürücüsü Boyutu": "13 Milimetre",
      "Dahili Mikrofon": "Evet",
      "Gürültü Kontrolü Özellikleri": "environmental_noise_cancellation",
      "Frekans Aralığı": "20 Hz - 20.000 Hz",
      "Malzeme": "Plastik",
      "Ürünün Özel Kullanım Alanları": "Müzik dinleme, işe gidip gelme, telefon",
      "Ürün İçin Önerilen Kullanım Alanları": "Oyun, Müzik Dinleme, Podcast'ler",
      "Uyumlu Cihazlar": "[Çeşitli Bluetooth özellikli cihazlar]",
      "Kablo Özelliği": "Kablo Olmadan",
      "Su Geçirmezlik Düzeyi": "Suya Dayanıklı",
      "Taşıma Kutusu Malzemesi": "Plastik",
      "Özellikleri": "Ultra Çalma Süresi, Yarı Kulak İçi Konfor, Hafif, Evrensel Telefon Kontrolü, Suya Dayanıklı",
      "Elektrikli mi?": "Hayır",
      "Kulaklık Girişi": "Jack yok",
      "Bağlantı Teknolojiisi": "Kablosuz",
      "Kablosuz İletişim Teknolojisi": "Bluetooth",
      "Bluetooth Menzili": "10 Metre",
      "Bluetooth Sürümü": "5.3",
      "Donanım Arabirimi": "USB",
      "Giriş Cihazı Arayüzü": "Bluetooth",
      "Bluetooth desteği var mı?": "Evet",
      "Kontrol Türü": "Dokunmatik Kontrol",
      "Kontrol Yöntemi": "Dokunmatik",
      "Kumanda Türü": "Bluetooth Kablosuz",
      "Charging Time": "3 Saat",
      "Pil Ömrü": "36 Saat",
      "Taşıma Kutusu Pili Ortalama Ömrü": "36 Saat",
      "Taşıma Kutusu Pili Şarj Süresi": "3 Saat",
      "Taşıma Kutusu Pili Kapasitesi": "700 Milliamp Saat",
      "Marka": "Soundcore",
      "Kulak Yerleştirme": "Kulak İçi",
      "Form Faktörü": "Kulak İçinde"
    },
    "images": [
      "https://m.media-amazon.com/images/I/41Maic3RIgL._AC_SL1500_.jpg"
    ],
    "variant_selection": "Mavi",
    "fetched_at": "2026-12-11T00:14:48.856Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /products/{asin}/reviews`

Top customer reviews shown on an Amazon Türkiye product page, usually 10-15.

Turkish reviews come first, then top reviews from other Amazon countries. Also returns the product's total rating count.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `products_reviews_by_asin` (Python, Ruby) · `productsReviewsByAsin` (JavaScript/TypeScript, PHP, Java) · `ProductsReviewsByAsin` (Go) · `ProductsReviewsByAsinAsync` (C#)

Parameters:

- `asin` (string, required, in the path): Amazon product id (10 characters; ISBN-10 for books), e.g. "B0D22SCBFW". Example: `B0D22SCBFW`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "asin": "B0D22SCBFW",
    "url": "https://www.amazon.com.tr/dp/B0D22SCBFW",
    "rating_count": 4846,
    "count": 13,
    "reviews": [
      {
        "id": "RHX8AO2926BQ6",
        "title": "ses çok iyi",
        "rating": 5,
        "author": "Ali",
        "date": "2026-11-25",
        "country": "Türkiye",
        "date_text": "Türkiye’de 25 Kasım 2026 tarihinde değerlendirildi",
        "verified_purchase": true,
        "variant": "Renk: Siyah",
        "body": "ürün çok güzel seste çok güzel tşkler",
        "helpful_votes": 0,
        "url": "https://www.amazon.com.tr/gp/customer-reviews/RHX8AO2926BQ6"
      }
    ],
    "pagination": {
      "count": 13,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-12-11T00:14:51.488Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /search`

Amazon Türkiye products matching a keyword, one site result page at a time, in the site's order.

A page is usually 48 organic rows plus up to ~12 sponsored placements (flagged), each ASIN once. Prices are TRY. Also returns the site's total-results text and whether a next page exists.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `search` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Search` (Go) · `SearchAsync` (C#)

Parameters:

- `q` (string, optional): search text. Example: `kulaklık`.
- `category` (string, optional): department search alias; "aps" = all departments. One of: `aps`, `electronics`, `computers`, `home`, `kitchen`, `garden`, `baby`, `pets`, `grocery`, `stripbooks`, `beauty`, `fashion`, `mi`, `office-products`, `automotive`, `toys`, `videogames`, `hpc`, `sports`, `diy`, `warehouse-deals`. Example: `aps`.
- `sort` (string, optional): relevance, price-asc, price-desc, rating (average customer review), newest, bestsellers. One of: `relevance`, `price-asc`, `price-desc`, `rating`, `newest`, `bestsellers`. Example: `relevance`.
- `min_price` (string, optional): minimum price in TRY (optional).
- `max_price` (string, optional): maximum price in TRY (optional).
- `page` (integer, optional): result page on the site, starting at 1. Example: `1`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "query": "kulaklık",
    "category": "aps",
    "sort": "relevance",
    "page": 1,
    "total_results_text": "8.000 üzeri sonuç arasından 1-48 arası gösteriliyor. Aranan ürün: \"kulaklık\"",
    "total_results": 8000,
    "has_next_page": true,
    "count": 59,
    "products": [
      {
        "position": 1,
        "asin": "B0D22SCBFW",
        "title": "Sponsorlu Reklam - Anker Soundcore K20i Kulak İçi Bluetooth Kulaklık, 36 Saat Çalma Süresi, Hızlı Şarj, ENC 2 Mikrofon, IPX5 Su Geçirmez, Mavi - A3994",
        "url": "https://www.amazon.com.tr/dp/B0D22SCBFW",
        "image": "https://m.media-amazon.com/images/I/41Maic3RIgL._AC_UL320_.jpg",
        "price": 1275,
        "list_price": null,
        "currency": "TRY",
        "rating": 3.9,
        "rating_count": 4846,
        "bought_past_month": null,
        "delivery": "ÜCRETSİZ teslimat 13 Ara Paz veya en hızlı teslimat Bugün",
        "sponsored": true
      }
    ],
    "pagination": {
      "count": 59,
      "has_more": true,
      "next_cursor": "WzEsIjhhZjEzOWI3IixudWxsLDAseyJwYWdlIjoyfV0"
    },
    "fetched_at": "2026-12-11T00:14:46.997Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

## More

- [Amazon Türkiye API page](https://maviapi.com/apis/amazon-com-tr?utm_source=github&utm_medium=readme&utm_campaign=sdk-amazon-com-tr): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/amazon-com-tr/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/amazon-com-tr/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-amazon-com-tr). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-amazon-com-tr) and get an API for it.

Other unofficial SDKs: [A101](https://github.com/maviapi-sdks/a101-unofficial-sdk) · [Airbnb](https://github.com/maviapi-sdks/airbnb-unofficial-sdk) · [Booking.com](https://github.com/maviapi-sdks/booking-unofficial-sdk) · [Brave Search](https://github.com/maviapi-sdks/search-brave-unofficial-sdk) · [Bubilet](https://github.com/maviapi-sdks/bubilet-unofficial-sdk) · [FlightList](https://github.com/maviapi-sdks/flightlist-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Maps](https://github.com/maviapi-sdks/google-maps-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Hepsiburada](https://github.com/maviapi-sdks/hepsiburada-unofficial-sdk) · [Instagram](https://github.com/maviapi-sdks/instagram-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [Madrid Cultural Agenda](https://github.com/maviapi-sdks/madrid-cultural-agenda-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Speedtest](https://github.com/maviapi-sdks/speedtest-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [Yemeksepeti](https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk) · [YouTube](https://github.com/maviapi-sdks/youtube-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
