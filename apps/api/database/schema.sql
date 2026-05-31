-- ============================================================
-- ENTERPRISE HOTEL PMS — COMPLETE DATABASE SCHEMA
-- Compatible with PostgreSQL 14+
-- Supports: Multi-Property, STATIC pricing (India) & DYNAMIC pricing (USA/Canada)
-- ============================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE pricing_model AS ENUM ('STATIC', 'DYNAMIC');
CREATE TYPE property_type AS ENUM ('HOTEL', 'RESORT', 'HOSTEL', 'SERVICE_APARTMENT', 'VACATION_RENTAL');
CREATE TYPE room_status AS ENUM ('VACANT', 'OCCUPIED', 'DIRTY', 'CLEAN', 'INSPECTED', 'OUT_OF_ORDER', 'MAINTENANCE');
CREATE TYPE reservation_status AS ENUM ('CONFIRMED', 'TENTATIVE', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW', 'WAITLISTED');
CREATE TYPE booking_source AS ENUM ('WALK_IN', 'DIRECT', 'PHONE', 'OTA_BOOKING_COM', 'OTA_EXPEDIA', 'OTA_AGODA', 'OTA_AIRBNB', 'OTA_MAKEMYTRIP', 'OTA_GOIBIBO', 'CORPORATE', 'TRAVEL_AGENT', 'WEBSITE', 'GDS');
CREATE TYPE payment_method AS ENUM ('CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'BANK_TRANSFER', 'CHEQUE', 'RAZORPAY', 'STRIPE', 'CORPORATE_ACCOUNT');
CREATE TYPE payment_status AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED');
CREATE TYPE folio_status AS ENUM ('OPEN', 'CLOSED', 'TRANSFERRED');
CREATE TYPE charge_type AS ENUM ('ROOM', 'FOOD', 'BEVERAGE', 'SPA', 'LAUNDRY', 'MINIBAR', 'TELEPHONE', 'INTERNET', 'TRANSPORT', 'MISCELLANEOUS', 'TAX', 'SERVICE_CHARGE', 'DISCOUNT');
CREATE TYPE housekeeping_status AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'INSPECTED', 'SKIPPED');
CREATE TYPE task_priority AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
CREATE TYPE gender AS ENUM ('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY');
CREATE TYPE guest_type AS ENUM ('REGULAR', 'VIP', 'CORPORATE', 'TRAVEL_AGENT', 'BLACKLISTED');
CREATE TYPE document_type AS ENUM ('PASSPORT', 'AADHAR', 'PAN', 'DRIVING_LICENSE', 'VOTER_ID', 'OCI', 'VISA');
CREATE TYPE user_status AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');
CREATE TYPE shift_type AS ENUM ('MORNING', 'AFTERNOON', 'NIGHT', 'FULL_DAY');
CREATE TYPE maintenance_status AS ENUM ('REPORTED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'DEFERRED');
CREATE TYPE invoice_type AS ENUM ('TAX_INVOICE', 'PROFORMA', 'CREDIT_NOTE', 'DEBIT_NOTE');
CREATE TYPE channel_type AS ENUM ('BOOKING_COM', 'EXPEDIA', 'AGODA', 'AIRBNB', 'MAKEMYTRIP', 'GOIBIBO', 'HOTELS_COM', 'CLEARTRIP');
CREATE TYPE pos_type AS ENUM ('RESTAURANT', 'SPA', 'BAR', 'ROOM_SERVICE', 'GIFT_SHOP', 'LAUNDRY');
CREATE TYPE tax_type AS ENUM ('GST', 'VAT', 'SERVICE_TAX', 'OCCUPANCY_TAX', 'CITY_TAX', 'LUXURY_TAX');
CREATE TYPE nationality_pricing AS ENUM ('DOMESTIC', 'FOREIGN', 'BOTH');

-- ============================================================
-- 1. ORGANIZATION & PROPERTY
-- ============================================================
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    legal_name VARCHAR(255),
    code VARCHAR(20) UNIQUE NOT NULL,
    logo_url TEXT,
    website VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100) DEFAULT 'India',
    postal_code VARCHAR(20),
    gst_number VARCHAR(50),
    pan_number VARCHAR(50),
    currency_code VARCHAR(10) DEFAULT 'INR',
    is_active BOOLEAN DEFAULT TRUE,
    subscription_plan VARCHAR(50) DEFAULT 'ENTERPRISE',
    subscription_expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(20) NOT NULL,
    property_type property_type DEFAULT 'HOTEL',
    pricing_model pricing_model NOT NULL DEFAULT 'STATIC',  -- KEY: India=STATIC, USA=DYNAMIC
    star_rating INTEGER CHECK (star_rating BETWEEN 1 AND 7),
    logo_url TEXT,
    cover_image_url TEXT,
    description TEXT,
    email VARCHAR(255),
    phone VARCHAR(50),
    fax VARCHAR(50),
    website VARCHAR(255),
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    currency_code VARCHAR(10) DEFAULT 'INR',
    timezone VARCHAR(100) DEFAULT 'Asia/Kolkata',
    check_in_time TIME DEFAULT '14:00',
    check_out_time TIME DEFAULT '11:00',
    total_rooms INTEGER DEFAULT 0,
    gst_number VARCHAR(50),
    pan_number VARCHAR(50),
    tan_number VARCHAR(50),
    bank_account VARCHAR(50),
    bank_ifsc VARCHAR(20),
    bank_name VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);

CREATE TABLE property_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE UNIQUE,
    -- Tax Configuration
    gst_enabled BOOLEAN DEFAULT TRUE,
    gst_on_room_below_1000 DECIMAL(5,2) DEFAULT 0,
    gst_on_room_1000_to_7499 DECIMAL(5,2) DEFAULT 12,
    gst_on_room_above_7500 DECIMAL(5,2) DEFAULT 18,
    -- USA/Canada Tax
    occupancy_tax_rate DECIMAL(5,2) DEFAULT 0,
    city_tax_rate DECIMAL(5,2) DEFAULT 0,
    -- Pricing
    allow_complimentary BOOLEAN DEFAULT TRUE,
    allow_house_use BOOLEAN DEFAULT TRUE,
    -- Check-in policies
    early_check_in_charge DECIMAL(10,2) DEFAULT 0,
    late_check_out_charge DECIMAL(10,2) DEFAULT 0,
    -- Booking engine
    booking_engine_enabled BOOLEAN DEFAULT FALSE,
    min_advance_booking_hours INTEGER DEFAULT 1,
    max_advance_booking_days INTEGER DEFAULT 365,
    cancellation_policy TEXT,
    -- Notifications
    email_on_booking BOOLEAN DEFAULT TRUE,
    sms_on_booking BOOLEAN DEFAULT FALSE,
    whatsapp_on_booking BOOLEAN DEFAULT FALSE,
    -- Night audit
    night_audit_time TIME DEFAULT '23:59',
    -- Dynamic pricing (only for DYNAMIC properties)
    dynamic_pricing_enabled BOOLEAN DEFAULT FALSE,
    yield_management_enabled BOOLEAN DEFAULT FALSE,
    min_price_factor DECIMAL(5,2) DEFAULT 0.5,  -- min = base_price * 0.5
    max_price_factor DECIMAL(5,2) DEFAULT 3.0,  -- max = base_price * 3.0
    -- Payment
    payment_gateway VARCHAR(50) DEFAULT 'RAZORPAY',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 2. ROOM MANAGEMENT
-- ============================================================
CREATE TABLE room_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL,
    description TEXT,
    max_occupancy INTEGER DEFAULT 2,
    max_adults INTEGER DEFAULT 2,
    max_children INTEGER DEFAULT 1,
    extra_bed_allowed BOOLEAN DEFAULT FALSE,
    area_sqft INTEGER,
    floor_level VARCHAR(50),
    amenities JSONB DEFAULT '[]',
    images JSONB DEFAULT '[]',
    base_price DECIMAL(12,2) NOT NULL DEFAULT 0,
    extra_adult_charge DECIMAL(10,2) DEFAULT 0,
    extra_child_charge DECIMAL(10,2) DEFAULT 0,
    extra_bed_charge DECIMAL(10,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(property_id, code)
);

CREATE TABLE rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    room_type_id UUID NOT NULL REFERENCES room_types(id),
    room_number VARCHAR(20) NOT NULL,
    floor INTEGER,
    building VARCHAR(50),
    wing VARCHAR(50),
    view_type VARCHAR(50),
    status room_status DEFAULT 'CLEAN',
    is_smoking BOOLEAN DEFAULT FALSE,
    is_accessible BOOLEAN DEFAULT FALSE,
    is_connecting BOOLEAN DEFAULT FALSE,
    connecting_room_id UUID REFERENCES rooms(id),
    notes TEXT,
    last_cleaned_at TIMESTAMP,
    last_inspected_at TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    is_out_of_order BOOLEAN DEFAULT FALSE,
    out_of_order_reason TEXT,
    out_of_order_from DATE,
    out_of_order_to DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(property_id, room_number)
);

-- ============================================================
-- 3. RATE PLANS & PRICING
-- ============================================================
CREATE TABLE rate_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL,
    description TEXT,
    meal_plan VARCHAR(50) DEFAULT 'EP',  -- EP, CP, MAP, AP
    is_refundable BOOLEAN DEFAULT TRUE,
    cancellation_hours INTEGER DEFAULT 24,
    cancellation_charge DECIMAL(10,2) DEFAULT 0,
    min_stay INTEGER DEFAULT 1,
    max_stay INTEGER DEFAULT 30,
    advance_booking_days INTEGER DEFAULT 0,
    is_public BOOLEAN DEFAULT TRUE,  -- visible in booking engine
    is_corporate BOOLEAN DEFAULT FALSE,
    is_ota BOOLEAN DEFAULT FALSE,
    ota_channel channel_type,
    nationality_pricing nationality_pricing DEFAULT 'BOTH',
    -- STATIC pricing: valid_from/to define the season
    valid_from DATE,
    valid_to DATE,
    -- Dynamic pricing override flag
    is_dynamic BOOLEAN DEFAULT FALSE,  -- if true, daily_prices table is used
    is_active BOOLEAN DEFAULT TRUE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(property_id, code)
);

-- STATIC pricing table (India model) — price set per room type per plan per season
CREATE TABLE rate_plan_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rate_plan_id UUID NOT NULL REFERENCES rate_plans(id) ON DELETE CASCADE,
    room_type_id UUID NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
    single_occupancy DECIMAL(12,2) NOT NULL DEFAULT 0,
    double_occupancy DECIMAL(12,2) NOT NULL DEFAULT 0,
    triple_occupancy DECIMAL(12,2) DEFAULT 0,
    extra_adult DECIMAL(10,2) DEFAULT 0,
    extra_child DECIMAL(10,2) DEFAULT 0,
    extra_bed DECIMAL(10,2) DEFAULT 0,
    weekend_surcharge_percent DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(rate_plan_id, room_type_id)
);

-- DYNAMIC pricing table (USA/Canada model) — price per date per room type
CREATE TABLE dynamic_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rate_plan_id UUID NOT NULL REFERENCES rate_plans(id) ON DELETE CASCADE,
    room_type_id UUID NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    single_occupancy DECIMAL(12,2) NOT NULL DEFAULT 0,
    double_occupancy DECIMAL(12,2) NOT NULL DEFAULT 0,
    triple_occupancy DECIMAL(12,2) DEFAULT 0,
    is_closed BOOLEAN DEFAULT FALSE,  -- stop-sell on this date
    min_stay INTEGER DEFAULT 1,
    max_stay INTEGER DEFAULT 30,
    closed_to_arrival BOOLEAN DEFAULT FALSE,
    closed_to_departure BOOLEAN DEFAULT FALSE,
    ai_recommended_price DECIMAL(12,2),
    demand_score DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(rate_plan_id, room_type_id, date)
);

-- ============================================================
-- 4. GUESTS / CRM
-- ============================================================
CREATE TABLE guests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id),  -- NULL = shared across org
    organization_id UUID REFERENCES organizations(id),
    guest_type guest_type DEFAULT 'REGULAR',
    salutation VARCHAR(20),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    full_name VARCHAR(255) GENERATED ALWAYS AS (salutation || ' ' || first_name || ' ' || COALESCE(last_name, '')) STORED,
    gender gender,
    date_of_birth DATE,
    nationality VARCHAR(100),
    language VARCHAR(50) DEFAULT 'English',
    email VARCHAR(255),
    phone VARCHAR(50),
    alternate_phone VARCHAR(50),
    whatsapp VARCHAR(50),
    company_name VARCHAR(255),
    designation VARCHAR(100),
    -- Address
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    postal_code VARCHAR(20),
    -- Preferences
    preferences JSONB DEFAULT '{}',
    special_requests TEXT,
    dietary_requirements TEXT,
    -- Loyalty
    loyalty_points INTEGER DEFAULT 0,
    total_stays INTEGER DEFAULT 0,
    total_revenue DECIMAL(14,2) DEFAULT 0,
    last_stay_date DATE,
    -- CRM
    notes TEXT,
    blacklisted BOOLEAN DEFAULT FALSE,
    blacklist_reason TEXT,
    gdpr_consent BOOLEAN DEFAULT FALSE,
    marketing_consent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE guest_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    guest_id UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
    document_type document_type NOT NULL,
    document_number VARCHAR(100) NOT NULL,
    issuing_country VARCHAR(100),
    issuing_authority VARCHAR(255),
    issued_date DATE,
    expiry_date DATE,
    document_url TEXT,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 5. RESERVATIONS
-- ============================================================
CREATE TABLE reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    reservation_number VARCHAR(30) UNIQUE NOT NULL,
    status reservation_status DEFAULT 'CONFIRMED',
    booking_source booking_source DEFAULT 'DIRECT',
    channel_booking_id VARCHAR(100),  -- OTA confirmation number
    -- Dates
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    actual_check_in TIMESTAMP,
    actual_check_out TIMESTAMP,
    nights INTEGER GENERATED ALWAYS AS (check_out_date - check_in_date) STORED,
    -- Primary guest
    primary_guest_id UUID REFERENCES guests(id),
    -- Group
    is_group BOOLEAN DEFAULT FALSE,
    group_name VARCHAR(255),
    group_id UUID,
    -- Booking details
    adults INTEGER DEFAULT 1,
    children INTEGER DEFAULT 0,
    infants INTEGER DEFAULT 0,
    rate_plan_id UUID REFERENCES rate_plans(id),
    special_requests TEXT,
    -- Pricing
    total_room_charges DECIMAL(14,2) DEFAULT 0,
    total_extras DECIMAL(14,2) DEFAULT 0,
    total_discount DECIMAL(14,2) DEFAULT 0,
    total_tax DECIMAL(14,2) DEFAULT 0,
    grand_total DECIMAL(14,2) DEFAULT 0,
    amount_paid DECIMAL(14,2) DEFAULT 0,
    balance_due DECIMAL(14,2) DEFAULT 0,
    -- Corporate/Agent
    company_id UUID,
    travel_agent_id UUID,
    corporate_rate DECIMAL(12,2),
    -- Cancellation
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    cancellation_charges DECIMAL(10,2) DEFAULT 0,
    -- No show
    no_show_at TIMESTAMP,
    no_show_charges DECIMAL(10,2) DEFAULT 0,
    -- Metadata
    booked_by_user_id UUID,
    notes TEXT,
    internal_notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE reservation_rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reservation_id UUID NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
    room_id UUID REFERENCES rooms(id),
    room_type_id UUID NOT NULL REFERENCES room_types(id),
    -- Guests in this specific room
    adults INTEGER DEFAULT 1,
    children INTEGER DEFAULT 0,
    extra_beds INTEGER DEFAULT 0,
    -- Pricing for this room
    rate_per_night DECIMAL(12,2) NOT NULL,
    total_charge DECIMAL(12,2) NOT NULL,
    -- Status
    is_checked_in BOOLEAN DEFAULT FALSE,
    is_checked_out BOOLEAN DEFAULT FALSE,
    check_in_at TIMESTAMP,
    check_out_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE reservation_guests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reservation_id UUID NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
    guest_id UUID NOT NULL REFERENCES guests(id),
    is_primary BOOLEAN DEFAULT FALSE,
    room_id UUID REFERENCES rooms(id),
    registration_card_signed BOOLEAN DEFAULT FALSE,
    registration_card_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 6. BILLING & FOLIOS
-- ============================================================
CREATE TABLE folios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    reservation_id UUID REFERENCES reservations(id),
    folio_number VARCHAR(30) UNIQUE NOT NULL,
    status folio_status DEFAULT 'OPEN',
    guest_id UUID REFERENCES guests(id),
    company_id UUID,
    -- Billing address
    billing_name VARCHAR(255),
    billing_address TEXT,
    billing_city VARCHAR(100),
    billing_state VARCHAR(100),
    billing_country VARCHAR(100),
    billing_postal_code VARCHAR(20),
    billing_gst VARCHAR(50),
    -- Totals
    sub_total DECIMAL(14,2) DEFAULT 0,
    discount_total DECIMAL(14,2) DEFAULT 0,
    tax_total DECIMAL(14,2) DEFAULT 0,
    grand_total DECIMAL(14,2) DEFAULT 0,
    paid_total DECIMAL(14,2) DEFAULT 0,
    balance DECIMAL(14,2) DEFAULT 0,
    -- Split billing
    is_master_folio BOOLEAN DEFAULT TRUE,
    parent_folio_id UUID REFERENCES folios(id),
    closed_at TIMESTAMP,
    closed_by UUID,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE folio_charges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    folio_id UUID NOT NULL REFERENCES folios(id) ON DELETE CASCADE,
    charge_type charge_type NOT NULL,
    description VARCHAR(255) NOT NULL,
    quantity DECIMAL(10,3) DEFAULT 1,
    unit_price DECIMAL(12,2) NOT NULL,
    amount DECIMAL(14,2) NOT NULL,
    discount_percent DECIMAL(5,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    net_amount DECIMAL(14,2) NOT NULL,
    tax_rate DECIMAL(5,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(14,2) NOT NULL,
    -- Optional references
    room_id UUID REFERENCES rooms(id),
    pos_outlet_id UUID,
    -- Date
    charge_date DATE DEFAULT CURRENT_DATE,
    transaction_at TIMESTAMP DEFAULT NOW(),
    posted_by UUID,
    voided BOOLEAN DEFAULT FALSE,
    void_reason TEXT,
    voided_at TIMESTAMP,
    voided_by UUID,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    folio_id UUID NOT NULL REFERENCES folios(id),
    reservation_id UUID REFERENCES reservations(id),
    payment_number VARCHAR(30) UNIQUE NOT NULL,
    payment_method payment_method NOT NULL,
    status payment_status DEFAULT 'COMPLETED',
    amount DECIMAL(14,2) NOT NULL,
    currency_code VARCHAR(10) DEFAULT 'INR',
    exchange_rate DECIMAL(10,4) DEFAULT 1,
    -- Gateway info
    gateway VARCHAR(50),
    gateway_transaction_id VARCHAR(255),
    gateway_reference VARCHAR(255),
    gateway_response JSONB,
    -- Card details (masked)
    card_last_four VARCHAR(4),
    card_type VARCHAR(50),
    -- UPI
    upi_id VARCHAR(100),
    upi_reference VARCHAR(100),
    -- Cheque
    cheque_number VARCHAR(50),
    cheque_date DATE,
    bank_name VARCHAR(100),
    -- Notes
    remarks TEXT,
    refund_reason TEXT,
    refunded_at TIMESTAMP,
    refunded_amount DECIMAL(14,2) DEFAULT 0,
    posted_by UUID,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    folio_id UUID NOT NULL REFERENCES folios(id),
    invoice_number VARCHAR(30) UNIQUE NOT NULL,
    invoice_type invoice_type DEFAULT 'TAX_INVOICE',
    invoice_date DATE DEFAULT CURRENT_DATE,
    due_date DATE,
    -- Billing details
    billing_name VARCHAR(255) NOT NULL,
    billing_address TEXT,
    billing_gst VARCHAR(50),
    -- Amounts
    sub_total DECIMAL(14,2) NOT NULL,
    cgst DECIMAL(10,2) DEFAULT 0,
    sgst DECIMAL(10,2) DEFAULT 0,
    igst DECIMAL(10,2) DEFAULT 0,
    other_tax DECIMAL(10,2) DEFAULT 0,
    grand_total DECIMAL(14,2) NOT NULL,
    -- Reference
    reference_number VARCHAR(100),
    pdf_url TEXT,
    -- Status
    is_void BOOLEAN DEFAULT FALSE,
    void_reason TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 7. HOUSEKEEPING
-- ============================================================
CREATE TABLE housekeeping_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    room_id UUID NOT NULL REFERENCES rooms(id),
    reservation_id UUID REFERENCES reservations(id),
    task_type VARCHAR(50) DEFAULT 'CLEANING',  -- CLEANING, TURNDOWN, DEEP_CLEAN, INSPECTION
    priority task_priority DEFAULT 'MEDIUM',
    status housekeeping_status DEFAULT 'PENDING',
    assigned_to UUID,
    notes TEXT,
    guest_request TEXT,
    dnd_until TIMESTAMP,  -- Do Not Disturb
    scheduled_at TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    inspected_by UUID,
    inspected_at TIMESTAMP,
    inspection_notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE lost_found (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    item_name VARCHAR(255) NOT NULL,
    description TEXT,
    location_found VARCHAR(255),
    room_id UUID REFERENCES rooms(id),
    found_by UUID,
    found_at TIMESTAMP DEFAULT NOW(),
    guest_id UUID REFERENCES guests(id),
    reservation_id UUID REFERENCES reservations(id),
    storage_location VARCHAR(255),
    image_url TEXT,
    status VARCHAR(50) DEFAULT 'UNCLAIMED',  -- UNCLAIMED, CLAIMED, DONATED, DISPOSED
    claimed_by VARCHAR(255),
    claimed_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE maintenance_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    room_id UUID REFERENCES rooms(id),
    location VARCHAR(255),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    priority task_priority DEFAULT 'MEDIUM',
    status maintenance_status DEFAULT 'REPORTED',
    category VARCHAR(100),
    assigned_to UUID,
    reported_by UUID,
    estimated_cost DECIMAL(10,2),
    actual_cost DECIMAL(10,2),
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    notes TEXT,
    images JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 8. POS (Point of Sale)
-- ============================================================
CREATE TABLE pos_outlets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    name VARCHAR(100) NOT NULL,
    pos_type pos_type NOT NULL,
    code VARCHAR(20) NOT NULL,
    tax_rate DECIMAL(5,2) DEFAULT 5,
    service_charge_percent DECIMAL(5,2) DEFAULT 10,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(property_id, code)
);

CREATE TABLE pos_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    outlet_id UUID NOT NULL REFERENCES pos_outlets(id),
    order_number VARCHAR(30) UNIQUE NOT NULL,
    reservation_id UUID REFERENCES reservations(id),
    room_id UUID REFERENCES rooms(id),
    guest_id UUID REFERENCES guests(id),
    table_number VARCHAR(20),
    -- Amounts
    sub_total DECIMAL(12,2) DEFAULT 0,
    service_charge DECIMAL(10,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(12,2) DEFAULT 0,
    -- Status
    status VARCHAR(50) DEFAULT 'OPEN',
    posted_to_folio BOOLEAN DEFAULT FALSE,
    folio_id UUID REFERENCES folios(id),
    payment_method payment_method,
    payment_status payment_status DEFAULT 'PENDING',
    served_by UUID,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE pos_order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES pos_orders(id) ON DELETE CASCADE,
    item_name VARCHAR(255) NOT NULL,
    item_code VARCHAR(50),
    category VARCHAR(100),
    quantity DECIMAL(10,3) DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    tax_rate DECIMAL(5,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(12,2) NOT NULL,
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 9. CHANNEL MANAGER
-- ============================================================
CREATE TABLE channel_mappings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    channel_type channel_type NOT NULL,
    channel_hotel_id VARCHAR(100),
    channel_property_name VARCHAR(255),
    api_endpoint VARCHAR(500),
    api_key_encrypted TEXT,
    api_secret_encrypted TEXT,
    username VARCHAR(100),
    is_active BOOLEAN DEFAULT FALSE,
    last_sync_at TIMESTAMP,
    sync_status VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(property_id, channel_type)
);

CREATE TABLE channel_room_mappings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_mapping_id UUID NOT NULL REFERENCES channel_mappings(id) ON DELETE CASCADE,
    room_type_id UUID NOT NULL REFERENCES room_types(id),
    channel_room_type_id VARCHAR(100),
    channel_room_type_name VARCHAR(255),
    channel_rate_plan_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 10. USERS & AUTHENTICATION
-- ============================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    property_id UUID REFERENCES properties(id),  -- NULL = access all properties
    employee_id VARCHAR(50),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    password_hash TEXT NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    avatar_url TEXT,
    status user_status DEFAULT 'ACTIVE',
    shift_type shift_type DEFAULT 'MORNING',
    department VARCHAR(100),
    -- Auth
    mfa_enabled BOOLEAN DEFAULT FALSE,
    mfa_secret TEXT,
    refresh_token_hash TEXT,
    last_login_at TIMESTAMP,
    last_login_ip VARCHAR(45),
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP,
    password_changed_at TIMESTAMP,
    -- Metadata
    is_super_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    property_id UUID REFERENCES properties(id),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL,
    description TEXT,
    is_system_role BOOLEAN DEFAULT FALSE,
    permissions JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);

CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    property_id UUID REFERENCES properties(id),
    granted_at TIMESTAMP DEFAULT NOW(),
    granted_by UUID REFERENCES users(id),
    UNIQUE(user_id, role_id, property_id)
);

-- ============================================================
-- 11. AUDIT LOGS
-- ============================================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id),
    organization_id UUID REFERENCES organizations(id),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 12. COMPANY & TRAVEL AGENTS
-- ============================================================
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(30),
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100),
    gst_number VARCHAR(50),
    credit_limit DECIMAL(14,2) DEFAULT 0,
    credit_days INTEGER DEFAULT 30,
    billing_cycle VARCHAR(50) DEFAULT 'MONTHLY',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE travel_agents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    name VARCHAR(255) NOT NULL,
    iata_number VARCHAR(50),
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    commission_percent DECIMAL(5,2) DEFAULT 10,
    credit_limit DECIMAL(14,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 13. NIGHT AUDIT
-- ============================================================
CREATE TABLE night_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    audit_date DATE NOT NULL,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    run_by UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'PENDING',
    -- Snapshot statistics
    total_rooms INTEGER,
    occupied_rooms INTEGER,
    vacant_rooms INTEGER,
    out_of_order_rooms INTEGER,
    occupancy_rate DECIMAL(5,2),
    arrivals INTEGER,
    departures INTEGER,
    no_shows INTEGER,
    cancellations INTEGER,
    -- Revenue
    room_revenue DECIMAL(14,2) DEFAULT 0,
    pos_revenue DECIMAL(14,2) DEFAULT 0,
    total_revenue DECIMAL(14,2) DEFAULT 0,
    -- Notes
    notes TEXT,
    UNIQUE(property_id, audit_date)
);

-- ============================================================
-- 14. INVENTORY / STORE
-- ============================================================
CREATE TABLE inventory_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL,
    parent_id UUID REFERENCES inventory_categories(id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    category_id UUID REFERENCES inventory_categories(id),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL,
    unit VARCHAR(30) DEFAULT 'PCS',
    current_stock DECIMAL(12,3) DEFAULT 0,
    min_stock DECIMAL(12,3) DEFAULT 0,
    max_stock DECIMAL(12,3) DEFAULT 0,
    reorder_point DECIMAL(12,3) DEFAULT 0,
    unit_cost DECIMAL(10,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(property_id, code)
);

CREATE TABLE vendors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    gst_number VARCHAR(50),
    pan_number VARCHAR(50),
    payment_terms INTEGER DEFAULT 30,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    po_number VARCHAR(30) UNIQUE NOT NULL,
    vendor_id UUID NOT NULL REFERENCES vendors(id),
    status VARCHAR(50) DEFAULT 'DRAFT',
    order_date DATE DEFAULT CURRENT_DATE,
    expected_delivery DATE,
    total_amount DECIMAL(14,2) DEFAULT 0,
    notes TEXT,
    approved_by UUID,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 15. HR MODULE
-- ============================================================
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    user_id UUID REFERENCES users(id),
    employee_code VARCHAR(30) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    department VARCHAR(100),
    designation VARCHAR(100),
    date_of_joining DATE,
    date_of_birth DATE,
    gender gender,
    phone VARCHAR(50),
    email VARCHAR(255),
    address TEXT,
    basic_salary DECIMAL(12,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES employees(id),
    property_id UUID NOT NULL REFERENCES properties(id),
    attendance_date DATE NOT NULL,
    shift_type shift_type DEFAULT 'MORNING',
    check_in TIMESTAMP,
    check_out TIMESTAMP,
    status VARCHAR(30) DEFAULT 'PRESENT',
    overtime_hours DECIMAL(5,2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(employee_id, attendance_date, shift_type)
);

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================
CREATE INDEX idx_properties_org ON properties(organization_id);
CREATE INDEX idx_rooms_property ON rooms(property_id);
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_reservations_property ON reservations(property_id);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_reservations_checkin ON reservations(check_in_date);
CREATE INDEX idx_reservations_checkout ON reservations(check_out_date);
CREATE INDEX idx_reservations_guest ON reservations(primary_guest_id);
CREATE INDEX idx_folios_reservation ON folios(reservation_id);
CREATE INDEX idx_charges_folio ON folio_charges(folio_id);
CREATE INDEX idx_payments_folio ON payments(folio_id);
CREATE INDEX idx_guests_email ON guests(email);
CREATE INDEX idx_guests_phone ON guests(phone);
CREATE INDEX idx_guests_org ON guests(organization_id);
CREATE INDEX idx_dynamic_prices_date ON dynamic_prices(date);
CREATE INDEX idx_dynamic_prices_plan_type ON dynamic_prices(rate_plan_id, room_type_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_housekeeping_room ON housekeeping_tasks(room_id);
CREATE INDEX idx_housekeeping_status ON housekeeping_tasks(status);
CREATE INDEX idx_night_audit_date ON night_audit_logs(property_id, audit_date);

-- Full-text search
CREATE INDEX idx_guests_search ON guests USING gin(to_tsvector('english', first_name || ' ' || COALESCE(last_name, '') || ' ' || COALESCE(email, '') || ' ' || COALESCE(phone, '')));
CREATE INDEX idx_reservations_search ON reservations USING gin(to_tsvector('english', reservation_number || ' ' || COALESCE(group_name, '')));
