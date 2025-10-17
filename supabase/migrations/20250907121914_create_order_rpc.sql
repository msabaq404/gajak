-- Define a custom type for cart items to make the function signature cleaner
create type public.cart_item as (
    product_id uuid,
    quantity int,
    unit_price numeric
);

-- The main transactional function
create or replace function public.create_new_order(
    p_user_id uuid,
    p_cart_items public.cart_item[],
    p_total_amount numeric,
    p_payment_method text,
    p_payment_status text,
    p_transaction_id text
)
returns uuid -- returns the new order_id
language plpgsql
-- SECURITY DEFINER is crucial to bypass RLS for internal operations like stock updates
security definer
set search_path = public
as $$
declare
    v_customer_id uuid;
    v_order_id uuid;
    v_item public.cart_item;
    v_product_stock int;
begin
    -- Step 1: Find or create the customer profile
    select id into v_customer_id from customers where auth_user_id = p_user_id;

    if v_customer_id is null then
        insert into customers (auth_user_id, email, full_name)
        select p_user_id, email, raw_user_meta_data->>'full_name' from auth.users where id = p_user_id
        returning id into v_customer_id;
    end if;

    -- Step 2: Create the order
    insert into orders (customer_id, total_amount, status)
    values (v_customer_id, p_total_amount, case when p_payment_status = 'successful' then 'paid' else 'pending' end)
    returning id into v_order_id;

    -- Step 3: Insert order items and update stock
    foreach v_item in array p_cart_items
    loop
        -- Check current stock
        select stock into v_product_stock from products where id = v_item.product_id;

        if v_product_stock < v_item.quantity then
            -- Not enough stock, fail the transaction
            raise exception 'Not enough stock for product %', v_item.product_id;
        end if;

        -- Insert the item into the order
        insert into order_items (order_id, product_id, quantity, unit_price)
        values (v_order_id, v_item.product_id, v_item.quantity, v_item.unit_price);

        -- Decrement the stock
        update products
        set stock = stock - v_item.quantity
        where id = v_item.product_id;
    end loop;

    -- Step 4: Create the payment record
    insert into payments (order_id, amount, method, status, transaction_id)
    values (v_order_id, p_total_amount, p_payment_method, p_payment_status, p_transaction_id);

    -- Step 5: Return the newly created order's ID
    return v_order_id;
end;
$$;
