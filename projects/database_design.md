//// ACCOUNTS
enum account_role {
  USER
  ADMIN
}

enum account_status {
  ACTIVE
  BANNED
}

Table accounts{
  id uuid [pk]
  email varchar [unique, not null]
  fullname varchar
  dob date
  password_hash varchar
  status account_status
  created_at datetime
  updated_at datetime
  last_login_at datetime
  last_login_ip varchar
  role account_role
}


//// USERS
Table users{
  id uuid [pk]
  username varchar [not null]
  account_id uuid [not null, ref: > accounts.id]
  level int
  coin int
  net_worth int
}

TABLE user_inventory {
  user_id uuid [not null]
  item_id uuid [not null]
  quantity int
  locked_quantity int
  updated_at timestamp

  indexes { (user_id, item_id) [pk] }
}
Ref: user_inventory.user_id > users.id [delete: cascade]
Ref:  user_inventory.item_id > items.id [delete: cascade]



//// ITEMS
Table item_groups{
  id uuid [pk]
  name varchar
}

enum item_rarities {
  COMMON
  RARE
  EPIC
}

Table items{
  id uuid [pk]
  item_group_id uuid [ref: > item_groups.id]
  name varchar
  description text
  rarity item_rarities
}


//// MARKETS
enum market_list_status {
  ACTIVE
  SOLD
  CANCELED
}

Table market_list{
  id uuid [pk]
  seller_user_id uuid [not null, ref: > users.id]
  item_id uuid [not null, ref: > items.id]
  quantity int
  price int
  buyer_user_id uuid
  created_at timestamp
  updated_at timestamp
  status market_list_status
}


//// CRAFT_SHOP
enum craft_shop_order_status {
  PROCESSING
  COLLECTED
}

Table craft_shop_orders {
  id uuid [pk]
  user_id uuid [not null, ref: > users.id]
  item_group_id uuid [not null, ref: > item_groups.id]
  result_item_id uuid [not null, ref: > items.id]
  cost int
  duration int // unit: second
  starts_at datetime
  finishes_at datetime
  status craft_shop_order_status
}


//// MERCHANT
Table merchant_trades {
  id uuid [pk]
  user_id uuid [not null, ref: > users.id]
  items_given json
  items_received json
  items_chosen json
  created_at datetime
}


//// FRIENDSHIP
Table friendships {
  user_id uuid [not null, ref: > users.id]
  friend_user_id uuid [not null, ref: > users.id]
  created_at datetime
  indexes { (user_id, friend_user_id) [pk]}
}

//// TICKETS
enum ticket_status {
  RECEIVED
  PROCESSING
  DONE
}

enum namespace {
  CRAFT_SHOP
  MERCHANT
  MARKET
  LEVEL
}

Table tickets {
  id uuid [pk]
  sender_id uuid [not null, ref: > users.id]
  namespace namespace
  subject text
  message text
  reply text
  reply_id uuid [ref: > accounts.id]
  status ticket_status
  priority varchar
  created_at datetime
  updated_at datetime
}


//// GAME_CONFIG
Table configs {
  id uuid [pk]
  namespace namespace
  version varchar
  is_current bool
  data json
  created_by uuid [not null, ref: > accounts.id]
  created_at datetime

  indexes {
    (namespace, version) [unique]
  }
}