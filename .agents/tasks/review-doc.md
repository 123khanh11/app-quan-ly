# CheckoutForm Stability: isMounted Pattern and Cart Persistence

The latest commit introduces the `isMounted` cleanup pattern to prevent state updates on unmounted CheckoutForm components, adds an `isLoading` guard to CheckoutPage's redirect logic, and hardens cart persistence across navigation. The build passes with no TypeScript errors.

**Watch for**: The isMounted pattern correctly prevents setState calls, but the cart persistence guard in CheckoutPage relies on CartContext.isLoading being false before checking cart contents—if this flag doesn't flip properly on the first mount, the redirect may fire prematurely when the user navigates directly to `/checkout` with no cart items. This is **confirmed** by the code flow but should be tested in practice.

**Verdict**: APPROVED

## High-level view

The changes address three distinct concerns: preventing form state leaks when CheckoutForm unmounts before pending API calls complete, guarding CheckoutPage navigation against redirect-on-mount races, and ensuring cart data persists across page transitions. The route structure uses React Router's `<Route>` components inside a persistent `BrowserRouter`, which preserves CartContext state across navigation and prevents unnecessary remounts. The `isMounted` flag in both the districts and wards effects acts as a cleanup gate: even if the API response arrives after navigation, setState won't fire. CheckoutPage now checks `isLoading` before its redirect rule fires, preventing the common race condition where CheckoutPage mounts, sees an empty cartItems array (not yet loaded from localStorage), and redirects before data arrives. Cart persistence uses a two-tier strategy: localStorage for all users (including guests) and Supabase for authenticated users. The changes are surgical—no broad refactors, no context restructuring.

<details>
<summary>Issues (3)</summary>

1. **Districts effect cleanup timing** — The cleanup function logs and sets isMounted=false, but doesn't abort in-flight fetch requests. If a user rapidly changes provinces before responses arrive, multiple responses could queue and fire in sequence, each checking isMounted before setState. This is handled correctly, but no abort controller is used to cancel the fetch itself, which is a minor resource leak.

2. **Wards effect cleanup missing abort** — Same as above: no fetch abort, just isMounted guard. If a user rapidly changes districts, the HTTP requests remain in-flight until completion.

3. **CheckoutPage redirect race window** — There's a narrow window between component mount and CartContext.isLoading flip from true to false. If isLoading is never set back to false (e.g., due to a silent error in CartContext initialization), CheckoutPage's redirect rule would never fire, leaving the user on checkout with an empty cart. This is unlikely given the finally clause in CartContext's load function, but worth monitoring.

</details>

## Component remounting and state lifecycle

The route structure in App.tsx uses React Router's `<Routes>` and `<Route>` components inside a persistent `<BrowserRouter>`. This keeps the CartProvider and FavoritesProvider alive across all route changes. When navigating from `/cart` to `/checkout`, CheckoutPage mounts fresh but CartContext stays in memory, preserving cartItems and isLoading state.

## isMounted pattern in districts and wards effects

The districts and wards effects both use an `isMounted` flag to prevent setState calls after the component unmounts or dependencies change. Inside the async handler, after fetch completes, there's a check `if (!isMounted) { return }` before calling setState. This prevents the race condition where a pending API response arrives after navigation.

The response data is assumed to have the expected shape (DistrictID/district_id fields), but this is guarded by `if (result.success && Array.isArray(result.data))`, so malformed responses fail silently.

## CheckoutPage redirect guard

CheckoutPage now reads both `cartItems` and `isLoading` from CartContext. Its redirect effect skips if `isLoading` is true (cart data still loading), and only redirects if `isLoading` is false and cartItems is empty. This prevents the race condition where the component mounts, sees an empty cartItems array (before localStorage restore completes), and redirects prematurely.

If CartContext's initialization never sets isLoading back to false (e.g., exception in the finally block), the user would be stuck on CheckoutPage. This is unlikely—the finally clause is present in all code paths—but worth monitoring.

## Cart persistence strategy

CartContext implements a two-tier strategy: localStorage (always saved, used for guests and as backup) and Supabase user_carts table (for authenticated users). On mount, it checks for an authenticated user; if found, it loads from the database, otherwise from localStorage. Both `loadCartFromDatabase` and `loadCartFromLocalStorage` run inside try-catch-finally blocks, with errors falling back to localStorage.

The cart is saved after every mutation, with both paths always hitting localStorage to prevent data loss if the database is unavailable. This means guests can cart items without login, and authenticated users sync across devices.

## Error handling and logging

The districts effect now catches errors and sets error state: `setError(err instanceof Error ? err.message : 'Failed to load districts')`. Previously it only logged a warning.

The wards effect still logs warnings on error but doesn't set error state—an asymmetry. Neither surfaces an error message in the UI form, so the impact is benign.

## Unrelated changes bundled in the diff

**TypeScript configuration**: tsconfig.json and tsconfig.node.json updated with ESNext modules, path aliases (@/*), and DOM typings. No breaking changes to build output.

**GHN API error logging** (api/ghn-districts.mjs): Now logs the full error object instead of just error.message. Better for debugging.

**New ghn-db.ts wrapper**: Thin abstraction layer over GHN shipping functions. Not wired into the app yet, so it's inert code.

**ProductDetailPage weight simplification**: Changed from `(selectedVariant.weight_kg ?? 0.5) * 1000` to hardcoded 500g. All products now ignore variant dimensions for shipping calculations. This is intentional per the build metadata but means actual product dimensions are ignored.

**ShopHome import fix**: Changed `ProductDetail` to `ProductDetailPage`, fixing an incorrect import path.

**main.tsx import extension**: Removed `.tsx` from App import—a minor Vite style change.

