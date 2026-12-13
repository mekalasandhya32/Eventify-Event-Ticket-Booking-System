import pytest
from django.contrib.auth import get_user_model

User = get_user_model()
pytestmark = pytest.mark.django_db

REGISTER = "/api/auth/register"
LOGIN = "/api/auth/login"


def payload(**over):
    data = {"name": "Sandhya", "email": "sandhya@example.com", "password": "Str0ngPass!"}
    data.update(over)
    return data


class TestRegister:
    def test_creates_user_and_hides_password(self, api_client):
        res = api_client.post(REGISTER, payload(), format="json")
        assert res.status_code == 201
        assert res.data["user"]["email"] == "sandhya@example.com"
        assert "password" not in res.data["user"]
        assert User.objects.filter(email="sandhya@example.com").exists()

    def test_password_is_hashed(self, api_client):
        api_client.post(REGISTER, payload(), format="json")
        stored = User.objects.get(email="sandhya@example.com")
        assert stored.password != "Str0ngPass!"
        assert stored.check_password("Str0ngPass!")

    def test_duplicate_email_rejected_case_insensitively(self, api_client):
        api_client.post(REGISTER, payload(), format="json")
        res = api_client.post(REGISTER, payload(email="SANDHYA@example.com"), format="json")
        assert res.status_code == 400
        assert "already exists" in res.data["error"]

    def test_short_password_rejected(self, api_client):
        res = api_client.post(REGISTER, payload(password="short"), format="json")
        assert res.status_code == 400

    def test_invalid_email_rejected(self, api_client):
        assert api_client.post(REGISTER, payload(email="nope"), format="json").status_code == 400

    def test_cannot_self_assign_admin_role(self, api_client):
        api_client.post(REGISTER, payload(role="admin"), format="json")
        assert User.objects.get(email="sandhya@example.com").role == "user"


class TestLogin:
    def test_valid_credentials_return_tokens(self, api_client, user):
        res = api_client.post(LOGIN, {"email": "user@example.com", "password": "Passw0rd!"}, format="json")
        assert res.status_code == 200
        assert res.data["access"] and res.data["refresh"]
        assert res.data["user"]["role"] == "user"

    def test_wrong_password_is_401(self, api_client, user):
        res = api_client.post(LOGIN, {"email": "user@example.com", "password": "wrong"}, format="json")
        assert res.status_code == 401

    def test_unknown_user_is_401(self, api_client):
        res = api_client.post(LOGIN, {"email": "ghost@example.com", "password": "x"}, format="json")
        assert res.status_code == 401

    def test_token_grants_access_to_protected_endpoint(self, api_client, user):
        token = api_client.post(LOGIN, {"email": "user@example.com", "password": "Passw0rd!"}, format="json").data["access"]
        api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        assert api_client.get("/api/events").status_code == 200

    def test_me_returns_current_user(self, user_client):
        assert user_client.get("/api/auth/me").data["email"] == "user@example.com"


class TestProfile:
    ME = "/api/auth/me"
    PASSWORD = "/api/auth/change-password"

    def test_update_name(self, user_client, user):
        res = user_client.patch(self.ME, {"name": "New Name"}, format="json")
        assert res.status_code == 200 and res.data["name"] == "New Name"
        user.refresh_from_db()
        assert user.first_name == "New Name"

    def test_blank_name_rejected(self, user_client):
        assert user_client.patch(self.ME, {"name": "  "}, format="json").status_code == 400

    def test_email_and_role_cannot_be_changed_here(self, user_client, user):
        user_client.patch(self.ME, {"name": "X", "email": "evil@example.com", "role": "admin"}, format="json")
        user.refresh_from_db()
        assert user.email == "user@example.com" and user.role == "user"

    def test_profile_requires_auth(self, api_client):
        assert api_client.patch(self.ME, {"name": "X"}, format="json").status_code == 401

    def test_change_password(self, user_client, user, api_client):
        res = user_client.post(self.PASSWORD, {"current_password": "Passw0rd!", "new_password": "BrandNew123"}, format="json")
        assert res.status_code == 200
        user.refresh_from_db()
        assert user.check_password("BrandNew123")
        login = api_client.post("/api/auth/login", {"email": "user@example.com", "password": "BrandNew123"}, format="json")
        assert login.status_code == 200

    def test_wrong_current_password_rejected(self, user_client, user):
        res = user_client.post(self.PASSWORD, {"current_password": "nope", "new_password": "BrandNew123"}, format="json")
        assert res.status_code == 400 and "incorrect" in res.data["error"]
        user.refresh_from_db()
        assert user.check_password("Passw0rd!")

    def test_short_new_password_rejected(self, user_client):
        res = user_client.post(self.PASSWORD, {"current_password": "Passw0rd!", "new_password": "short"}, format="json")
        assert res.status_code == 400

    def test_change_password_requires_auth(self, api_client):
        assert api_client.post(self.PASSWORD, {}, format="json").status_code == 401
