from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_list_products():
    response = client.get("/api/products")
    assert response.status_code == 200
    products = response.json()
    assert {product["id"] for product in products} == {101, 102, 103, 104}
    assert all(
        {"id", "name", "category", "price", "stock_quantity", "active"}
        <= product.keys()
        for product in products
    )


def test_search_products():
    response = client.get("/api/products?search=headphones")
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == 102


def test_search_products_trims_whitespace_and_ignores_case():
    response = client.get("/api/products", params={"search": "  HEADphones  "})
    assert response.status_code == 200
    assert [product["id"] for product in response.json()] == [102]


def test_search_products_with_no_match_or_empty_search():
    no_match_response = client.get(
        "/api/products",
        params={"search": "product that does not exist"},
    )
    empty_search_response = client.get("/api/products", params={"search": ""})

    assert no_match_response.status_code == 200
    assert no_match_response.json() == []
    assert empty_search_response.status_code == 200
    assert len(empty_search_response.json()) == 4


def test_product_details():
    response = client.get("/api/products/101")

    assert response.status_code == 200
    assert response.json()["id"] == 101
    assert response.json()["name"] == "4K Smart Television"


def test_product_not_found():
    response = client.get("/api/products/999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Product not found"


def test_low_stock_products():
    response = client.get("/api/products/low-stock?threshold=5")
    assert response.status_code == 200
    assert {item["id"] for item in response.json()} == {102, 103}


def test_low_stock_products_default_and_zero_threshold():
    default_response = client.get("/api/products/low-stock")
    zero_threshold_response = client.get(
        "/api/products/low-stock",
        params={"threshold": 0},
    )

    assert default_response.status_code == 200
    assert {item["id"] for item in default_response.json()} == {102, 103}
    assert zero_threshold_response.status_code == 200
    assert {item["id"] for item in zero_threshold_response.json()} == {103}


def test_low_stock_products_includes_threshold_boundary():
    original_stock = client.get("/api/products/102").json()["stock_quantity"]
    try:
        update_response = client.patch(
            "/api/products/102/stock",
            json={"stock_quantity": 5},
        )
        response = client.get(
            "/api/products/low-stock",
            params={"threshold": 5},
        )

        assert update_response.status_code == 200
        assert response.status_code == 200
        assert 102 in {product["id"] for product in response.json()}
    finally:
        client.patch(
            "/api/products/102/stock",
            json={"stock_quantity": original_stock},
        )


def test_low_stock_products_rejects_negative_threshold():
    response = client.get(
        "/api/products/low-stock",
        params={"threshold": -1},
    )

    assert response.status_code == 422


def test_update_product_stock():
    original_stock = client.get("/api/products/102").json()["stock_quantity"]
    try:
        response = client.patch(
            "/api/products/102/stock",
            json={"stock_quantity": 8},
        )

        assert response.status_code == 200
        assert response.json()["stock_quantity"] == 8
        assert client.get("/api/products/102").json()["stock_quantity"] == 8
        assert 102 not in {
            product["id"]
            for product in client.get(
                "/api/products/low-stock",
                params={"threshold": 5},
            ).json()
        }

        zero_stock_response = client.patch(
            "/api/products/102/stock",
            json={"stock_quantity": 0},
        )
        assert zero_stock_response.status_code == 200
        assert zero_stock_response.json()["stock_quantity"] == 0
        assert client.get("/api/products/102").json()["stock_quantity"] == 0
        assert 102 in {
            product["id"]
            for product in client.get(
                "/api/products/low-stock",
                params={"threshold": 5},
            ).json()
        }
    finally:
        client.patch(
            "/api/products/102/stock",
            json={"stock_quantity": original_stock},
        )


def test_update_product_stock_rejects_invalid_quantities():
    original_stock = client.get("/api/products/102").json()["stock_quantity"]
    invalid_payloads = [
        {"stock_quantity": -1},
        {"stock_quantity": 1.5},
        {"stock_quantity": "invalid"},
        {"stock_quantity": True},
        {},
    ]

    for payload in invalid_payloads:
        response = client.patch(
            "/api/products/102/stock",
            json=payload,
        )
        assert response.status_code == 422
        assert client.get("/api/products/102").json()["stock_quantity"] == original_stock

    malformed_response = client.patch(
        "/api/products/102/stock",
        content="{",
        headers={"Content-Type": "application/json"},
    )
    assert malformed_response.status_code == 422
    assert client.get("/api/products/102").json()["stock_quantity"] == original_stock


def test_update_stock_product_not_found():
    response = client.patch(
        "/api/products/999/stock",
        json={"stock_quantity": 10},
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Product not found"
