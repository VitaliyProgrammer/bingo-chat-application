# 📖 User Guide — what to click, step by step

BingoChat is a desktop web app. Open it in Chrome, Edge, Firefox or Opera at
http://localhost:5280 (or your deployed address). Setup is in [`06-setup-guide.md`](06-setup-guide.md).

## 1. Try it without signing up (30 seconds)

1. On the welcome screen find **"or try it without signing up"**.
2. Type your name in **"Enter as"**.
3. Click **Enter the demo**. You join the shared demo room as a guest.
4. To see real time, open a **new tab, an incognito window or another browser**, repeat steps 1–3
   with a different name, and write to each other.

> A demo account lives 24 hours and has no email, so password reset and a profile photo are off.

## 2. Create an account

1. Open the **Sign up** tab.
2. Fill in **First name**, **Last name**, **Nickname**, **Email**, **Password** (min. 8 characters)
   and **Repeat password**.
3. Click **Create account**. You are logged in at once.

## 3. Log in

1. Open the **Log in** tab.
2. Enter **Email** and **Password**.
3. Click **Log in**. The session survives a browser restart until you click **Log out**.

## 4. Forgot your password

1. On the **Log in** tab click **Forgot password?**.
2. Enter your email and click **Send link**.
3. Open the letter (locally: http://localhost:8025) and click the link.
4. Enter a **New password** and click **Save password**.
5. You are signed out on every device. Log in with the new password.

> The link works once and for 30 minutes. A new request cancels the previous link.

## 5. The main screen

| Area | What it is |
|---|---|
| ☰ (top left) | Menu: Chats, Feedback, Admin, Appearance, language, Settings, Log out |
| Left column | Chat list with search and the filters **All / Unread / Groups** |
| Centre | The open chat |
| Right panel | Details of the open chat. Toggle it with the square button in the chat header |

- **Search chats:** click the search field or press `Ctrl+K`.
- **Resize the chat list:** drag its right edge; double-click the edge to reset the width.

## 6. Start a conversation

1. Click **+** (**New chat or group**) above the chat list.
2. Keep **Personal chat** selected.
3. Type at least 2 characters of a **Nickname** and click the person.
4. The chat opens; write the first message.

## 7. Create a group

1. Click **+**, then switch to **Group**.
2. Enter a **Group name**.
3. Optionally turn on **Private group**: only the admin can add members.
4. Find people by nickname and click each one (at least two).
5. Click **Create group**. You become the group admin.

## 8. Write messages

1. Type in **Write a message**.
2. Press `Enter` to send, `Shift+Enter` for a new line.
3. Click 🙂 for emoji: categories at the top, search by name in your interface language.

Under your last message you see its status: **Sending… → Sent → Delivered → Read**.

## 9. Work with a message

Hover over a message to see its action bar.

| Button | What it does |
|---|---|
| 🙂 | Add a reaction; click a reaction again to remove it |
| ↩ | **Reply**: the quote appears above the input; ✕ cancels |
| ⋯ | **Copy text** and **Pin / Unpin**; for your own messages also **Remind me…**, **Edit** and **Delete** |

- **Edit:** the text moves to the input; `Enter` saves, ✕ cancels. The message gets the mark *edited*.
- **Remind me…:** choose **In an hour**, **This evening**, **Tomorrow morning** or a **Custom time**.
  At that time a reminder card appears with **Open chat**.

## 10. The right panel

**Personal chat:** photo (click to enlarge), name, nickname, pinned messages, **Block user**.

**Group:** members with online status, pinned messages and, for the admin:

| Action | How |
|---|---|
| Add members | **Add members** → find by nickname |
| Group photo | **Add / Change / Remove group photo** |
| Make another admin | Hover a member → **⋯** → **Make admin** |
| Remove a member | Hover a member → **⋯** → **Remove from group** |

Any member can click **Leave group**. The admin must first make someone else the admin.

## 11. Contact profile

Click the name in the chat header: a card shows the photo, nickname and email.
Click the photo to see it full size.

## 12. Notes

**Notes** is a private chat with yourself at the top of the list: links, ideas, reminders.

## 13. Settings

Open ☰ → **Settings**.

1. **Profile:** **Add / Change / Remove photo**. Drag and zoom the picture inside the circle,
   then click **Save**. JPEG, PNG or WebP up to 10 MB.
2. **Message sounds:** on or off.
3. **Push notifications:** turn on, allow notifications when the browser asks, and wait until the
   text says *"New messages arrive even when the tab is closed"*.
4. **Interface language:** UK, EN or RU.
5. **Appearance:** **Change theme**.

> No notifications although they are on? Allow the browser in Windows Settings → System →
> Notifications and turn off Focus assist.

## 14. Themes

1. Open ☰ → **Appearance** (or **Theme:** on the welcome screen).
2. Pick one of 13 themes in four groups: **Neon**, **Scenes**, **Light**, **Dark**.
3. The theme applies immediately and is remembered.

## 15. Feedback

1. Open ☰ → **Feedback**.
2. Choose the request type (**Bug**, **Idea** or **Question**), enter an email for the reply and
   describe what happened.
3. Click **Send**. The admin's reply appears in **My requests**; the menu shows a dot when it arrives.

## 16. Admin (admins only)

Visible only for emails listed in `BINGO_ADMIN_EMAILS`.

1. Open ☰ → **Admin**.
2. Pick a request, set its **Status** (New, Resolved, Rejected) and write a **Reply**.
3. Click **Save**.

Admins answer feedback and can block a group with a reason; they cannot read private chats.

## 17. Log out

Open ☰ → **Log out**. Push notifications for this browser are switched off as well.
