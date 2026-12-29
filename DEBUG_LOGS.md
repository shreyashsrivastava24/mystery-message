### 1. Middleware Infinite Redirect Loop (`startsWith('/')`) & RSC Fetch Error

- **Error:**  
  `[browser] Failed to fetch RSC payload for http://localhost:3000/dashboard. Falling back to browser navigation. TypeError: Failed to fetch`

- **Reason (Kyu aayi):**  
  Middleware (`src/middleware.ts`) mein `url.pathname.startsWith('/')` condition lagi thi. Kyunki har URL `/` se start hota hai, ye condition `/dashboard` par bhi `true` ho gayi. Isliye authenticated user baar-baar `/dashboard` par hi redirect hota raha (infinite redirect loop) aur RSC fetch fail ho gaya.

- **Fix (Kaise sahi kiya):**  
  `url.pathname.startsWith('/')` ko exact match `url.pathname === '/'` se replace kiya:
  ```ts
  // Before
  url.pathname.startsWith('/')

  // After
  url.pathname === '/'
  ```


### 2. Dashboard `TypeError` — Cannot destructure property 'username' of undefined

- **Error:**  
  `TypeError: Cannot destructure property 'username' of '(intermediate value)' as it is undefined.`

- **Reason (Kyu aayi):**  
  Pehle render par `useSession()` loading state mein hota hai, isliye `session` ki value `undefined` hoti hai. `if (!session || !session.user)` guard clause neeche likha tha, isliye usse pehle hi `const { username } = session?.user as User` run ho kar crash ho gaya.

- **Fix (Kaise sahi kiya):**  
  Guard clause ko destructuring se **upar** shift kar diya:
  ```tsx
  if (!session || !session.user) {
      return <div>Please Login</div>
  }

  const { username } = session.user as User
  ```

### 3. Dashboard `GET /api/get-messages` 401 — User not found

- **Error:**  
  Dashboard load karte waqt `/api/get-messages` se `401 Unauthorized` aur response `{"success":false,"message":"User not found"}` mila, jis wajah se username/messages properly handle nahi ho rahe the.

- **Reason (Kyu aayi):**  
  Aggregation pipeline mein `$unwind: "$messages"` bina `preserveNullAndEmptyArrays` ke use ho raha tha. Jab kisi user ke paas **0 messages** (`messages: []`) hote hain:
  1. `$match` us user ko dhoond leta hai.
  2. `$unwind: '$messages'` dekhta hai ki array khali hai, aur us user ke poore document ko pipeline se **drop** kar deta hai.
  3. Result mein `user` ek khali array `[]` ban jata hai (`user.length === 0`).
  4. API galti se `"User not found"` return kar deti hai.

  *(Saath hi, `$group` mein `$_id` ki jagah `$id` typo hone se bhi grouping sahi se nahi hoti.)*

- **Fix (Kaise sahi kiya):**  
  `$unwind` mein `preserveNullAndEmptyArrays: true` add kiya, `$group` mein `$_id` sahi kiya, aur response mein `.filter(Boolean)` lagaya taaki empty/null entry hat jaye. Ab existing user ke messages empty hon toh API `200` ke saath `messages: []` deti hai, aur user sach mein na mile toh `404` return karti hai.

  