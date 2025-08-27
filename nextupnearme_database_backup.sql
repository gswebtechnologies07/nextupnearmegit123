--
-- PostgreSQL database dump
--

-- Dumped from database version 16.9 (84ade85)
-- Dumped by pg_dump version 16.9

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: about_page_stats; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.about_page_stats (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    total_listings integer DEFAULT 0,
    total_cities integer DEFAULT 0,
    weekly_subscribers integer DEFAULT 0,
    events_this_month integer DEFAULT 0,
    use_live_data boolean DEFAULT true,
    is_visible boolean DEFAULT true,
    last_updated timestamp without time zone DEFAULT now(),
    updated_by character varying
);


ALTER TABLE public.about_page_stats OWNER TO neondb_owner;

--
-- Name: admin_accounts; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.admin_accounts (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    username text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    role text NOT NULL,
    first_name text,
    last_name text,
    is_active boolean DEFAULT true,
    permissions json,
    last_login_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    created_by character varying
);


ALTER TABLE public.admin_accounts OWNER TO neondb_owner;

--
-- Name: alert_configs; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.alert_configs (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    alert_type text NOT NULL,
    is_enabled boolean DEFAULT true,
    admin_emails json DEFAULT '[]'::json,
    email_template text,
    slack_webhook_url text,
    cooldown_minutes integer DEFAULT 0,
    last_triggered_at timestamp without time zone,
    trigger_count integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.alert_configs OWNER TO neondb_owner;

--
-- Name: auth_tokens; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.auth_tokens (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    business_id character varying NOT NULL,
    token character varying NOT NULL,
    type text NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    used_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT auth_tokens_type_check CHECK ((type = ANY (ARRAY['login'::text, 'auto_login'::text, 'password_reset'::text])))
);


ALTER TABLE public.auth_tokens OWNER TO neondb_owner;

--
-- Name: business_accounts; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.business_accounts (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    business_id character varying NOT NULL,
    email character varying NOT NULL,
    password_hash character varying NOT NULL,
    is_first_login boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    last_login_at timestamp without time zone
);


ALTER TABLE public.business_accounts OWNER TO neondb_owner;

--
-- Name: businesses; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.businesses (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    description text,
    category text NOT NULL,
    address text NOT NULL,
    city text NOT NULL,
    state text NOT NULL,
    zip_code text NOT NULL,
    phone text,
    email text,
    website text,
    opening_date timestamp without time zone,
    status text DEFAULT 'pending'::text NOT NULL,
    listing_type text DEFAULT 'business'::text NOT NULL,
    tier text DEFAULT 'free'::text NOT NULL,
    is_featured boolean DEFAULT false NOT NULL,
    is_just_opened boolean DEFAULT false NOT NULL,
    images json,
    special_offers text,
    submitted_at timestamp without time zone DEFAULT now() NOT NULL,
    expires_at timestamp without time zone,
    owner_name text,
    owner_email text NOT NULL,
    event_date timestamp without time zone,
    event_end_date timestamp without time zone,
    extended_visibility_days integer,
    is_sponsored boolean DEFAULT false NOT NULL,
    is_verified boolean DEFAULT false NOT NULL,
    flag_count integer DEFAULT 0 NOT NULL,
    flag_reasons json,
    last_status_change timestamp without time zone DEFAULT now() NOT NULL,
    social_media json,
    category_flagged boolean DEFAULT false NOT NULL,
    admin_notes text,
    status_history json,
    duplicate_report_id character varying,
    automatic_transitions boolean DEFAULT true NOT NULL,
    generic_description text,
    business_password text,
    business_login_created boolean DEFAULT false NOT NULL,
    last_login_at timestamp without time zone,
    analytics json DEFAULT '{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}'::json,
    list_date timestamp without time zone DEFAULT now() NOT NULL,
    like_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public.businesses OWNER TO neondb_owner;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.categories (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    category text NOT NULL,
    subcategory text NOT NULL,
    slug text NOT NULL,
    is_active boolean DEFAULT true,
    is_popular boolean DEFAULT false,
    popular_order integer DEFAULT 0,
    business_count integer DEFAULT 0,
    icon text DEFAULT '🏢'::text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.categories OWNER TO neondb_owner;

--
-- Name: category_stats; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.category_stats (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    category_id text NOT NULL,
    category_name text NOT NULL,
    listing_count integer DEFAULT 0 NOT NULL,
    is_manual_mode boolean DEFAULT true NOT NULL,
    last_updated timestamp without time zone DEFAULT now() NOT NULL,
    updated_by text DEFAULT 'admin'::text
);


ALTER TABLE public.category_stats OWNER TO neondb_owner;

--
-- Name: cities; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.cities (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    state text,
    is_active boolean DEFAULT false,
    is_launched boolean DEFAULT false,
    launch_date timestamp without time zone,
    waitlist_count integer DEFAULT 0,
    business_count integer DEFAULT 0,
    added_by text DEFAULT 'system'::text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    is_popular boolean DEFAULT false,
    popular_order integer DEFAULT 0,
    is_approved boolean DEFAULT false,
    approved_by text,
    approved_at timestamp without time zone,
    submission_source text DEFAULT 'business_listing'::text,
    admin_notes text,
    has_custom_seo boolean DEFAULT false,
    seo_generated_at timestamp without time zone
);


ALTER TABLE public.cities OWNER TO neondb_owner;

--
-- Name: city_waitlist; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.city_waitlist (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    email text NOT NULL,
    name text,
    city text NOT NULL,
    state text,
    is_active boolean DEFAULT true,
    has_been_notified boolean DEFAULT false,
    notification_sent_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.city_waitlist OWNER TO neondb_owner;

--
-- Name: duplicate_flags; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.duplicate_flags (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    submission_id character varying NOT NULL,
    potential_duplicate_id character varying,
    flag_type text NOT NULL,
    similarity integer DEFAULT 0 NOT NULL,
    review_status text DEFAULT 'pending'::text NOT NULL,
    reviewed_by text,
    reviewed_at timestamp without time zone,
    submitter_action text,
    admin_notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.duplicate_flags OWNER TO neondb_owner;

--
-- Name: email_logs; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.email_logs (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    email_type text NOT NULL,
    recipient_email text NOT NULL,
    recipient_name text,
    subject text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    business_id character varying,
    sent_at timestamp without time zone,
    opened_at timestamp without time zone,
    clicked_at timestamp without time zone,
    error_message text,
    template_used text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.email_logs OWNER TO neondb_owner;

--
-- Name: email_settings; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.email_settings (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    contact_email text DEFAULT 'contact@nextupnearme.com'::text NOT NULL,
    advertising_email text DEFAULT 'advertising@nextupnearme.com'::text NOT NULL,
    support_email text DEFAULT 'support@nextupnearme.com'::text NOT NULL,
    business_inquiries_email text DEFAULT 'business@nextupnearme.com'::text NOT NULL,
    from_email text DEFAULT 'hello@nextupnearme.com'::text NOT NULL,
    from_name text DEFAULT 'NextUpNearMe'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    inbound_email text DEFAULT 'contact@nextupnearme.com'::text
);


ALTER TABLE public.email_settings OWNER TO neondb_owner;

--
-- Name: email_templates; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.email_templates (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    template_key text NOT NULL,
    template_name text NOT NULL,
    subject text NOT NULL,
    html_content text NOT NULL,
    text_content text,
    variables json DEFAULT '[]'::json,
    category text NOT NULL,
    is_active boolean DEFAULT true,
    last_used_at timestamp without time zone,
    usage_count integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    created_by character varying
);


ALTER TABLE public.email_templates OWNER TO neondb_owner;

--
-- Name: featured_alerts; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.featured_alerts (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    email text NOT NULL,
    category text NOT NULL,
    business_id character varying,
    is_active boolean DEFAULT true NOT NULL,
    notification_sent boolean DEFAULT false NOT NULL,
    upgrade_window_expires timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.featured_alerts OWNER TO neondb_owner;

--
-- Name: inbound_emails; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.inbound_emails (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    message_id text,
    from_email text NOT NULL,
    from_name text,
    to_email text NOT NULL,
    subject text NOT NULL,
    text_content text,
    html_content text,
    attachments text[],
    is_read boolean DEFAULT false,
    is_replied boolean DEFAULT false,
    priority text DEFAULT 'normal'::text,
    tags text[],
    received_at timestamp without time zone DEFAULT now(),
    read_at timestamp without time zone,
    replied_at timestamp without time zone
);


ALTER TABLE public.inbound_emails OWNER TO neondb_owner;

--
-- Name: monthly_digests; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.monthly_digests (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    email text NOT NULL,
    city text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    name text NOT NULL,
    last_sent timestamp without time zone
);


ALTER TABLE public.monthly_digests OWNER TO neondb_owner;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.notifications (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    business_id character varying NOT NULL,
    email text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    name text NOT NULL
);


ALTER TABLE public.notifications OWNER TO neondb_owner;

--
-- Name: payment_intents; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.payment_intents (
    id character varying NOT NULL,
    business_id character varying,
    amount integer NOT NULL,
    status text NOT NULL,
    tier text,
    created integer NOT NULL,
    description text,
    metadata text
);


ALTER TABLE public.payment_intents OWNER TO neondb_owner;

--
-- Name: platform_stats; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.platform_stats (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    total_listings integer DEFAULT 0 NOT NULL,
    total_cities integer DEFAULT 0 NOT NULL,
    featured_businesses integer DEFAULT 0 NOT NULL,
    recently_opened integer DEFAULT 0 NOT NULL,
    pending_approvals integer DEFAULT 0 NOT NULL,
    active_business_users integer DEFAULT 0 NOT NULL,
    is_manual_mode boolean DEFAULT false NOT NULL,
    last_updated timestamp without time zone DEFAULT now() NOT NULL,
    updated_by text DEFAULT 'admin'::text,
    monthly_subscribers integer DEFAULT 0 NOT NULL,
    monthly_active_users text DEFAULT '2.3M+'::text,
    cities_covered text DEFAULT '156'::text,
    business_listings text DEFAULT '43K+'::text,
    monthly_page_views text DEFAULT '8.7M+'::text,
    total_listings_is_manual boolean DEFAULT false NOT NULL,
    total_cities_is_manual boolean DEFAULT false NOT NULL,
    monthly_subscribers_is_manual boolean DEFAULT false NOT NULL,
    featured_businesses_is_manual boolean DEFAULT false NOT NULL,
    recently_opened_is_manual boolean DEFAULT false NOT NULL,
    active_business_users_is_manual boolean DEFAULT false NOT NULL
);


ALTER TABLE public.platform_stats OWNER TO neondb_owner;

--
-- Name: pricing_config; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.pricing_config (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    tier text NOT NULL,
    name text NOT NULL,
    price integer NOT NULL,
    description text,
    features json,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.pricing_config OWNER TO neondb_owner;

--
-- Name: static_content; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.static_content (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    section text NOT NULL,
    key text NOT NULL,
    value text NOT NULL,
    display_order integer DEFAULT 0,
    is_active boolean DEFAULT true,
    updated_by text DEFAULT 'admin'::text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.static_content OWNER TO neondb_owner;

--
-- Name: status_transitions; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.status_transitions (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    business_id character varying NOT NULL,
    from_status text NOT NULL,
    to_status text NOT NULL,
    reason text,
    triggered_by text,
    automated_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.status_transitions OWNER TO neondb_owner;

--
-- Name: submission_rate_limit; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.submission_rate_limit (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    identifier text NOT NULL,
    identifier_type text NOT NULL,
    submission_count integer DEFAULT 1 NOT NULL,
    last_submission timestamp without time zone DEFAULT now() NOT NULL,
    reset_at timestamp without time zone NOT NULL,
    is_blocked boolean DEFAULT false NOT NULL,
    blocked_until timestamp without time zone
);


ALTER TABLE public.submission_rate_limit OWNER TO neondb_owner;

--
-- Name: testimonials; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.testimonials (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text,
    business_name text,
    city text,
    story text NOT NULL,
    rating integer DEFAULT 5 NOT NULL,
    user_type text DEFAULT 'customer'::text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    can_contact boolean DEFAULT false NOT NULL,
    is_displayed boolean DEFAULT false NOT NULL,
    display_order integer,
    submitted_at timestamp without time zone DEFAULT now() NOT NULL,
    approved_at timestamp without time zone,
    approved_by character varying,
    business_id character varying
);


ALTER TABLE public.testimonials OWNER TO neondb_owner;

--
-- Name: users; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.users (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    username text NOT NULL,
    password text NOT NULL
);


ALTER TABLE public.users OWNER TO neondb_owner;

--
-- Data for Name: about_page_stats; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.about_page_stats (id, total_listings, total_cities, weekly_subscribers, events_this_month, use_live_data, is_visible, last_updated, updated_by) FROM stdin;
861386d7-f5d4-47bc-8c92-dc8d9fa551e9	37	7	3	0	t	t	2025-08-23 04:41:37.43	admin
\.


--
-- Data for Name: admin_accounts; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.admin_accounts (id, username, email, password_hash, role, first_name, last_name, is_active, permissions, last_login_at, created_at, updated_at, created_by) FROM stdin;
0ca45350-2f00-43d1-9753-91245c7276ca	sarah_content	sarah@nextupnearme.com	ContentMod2024!	content_moderator	Sarah	Johnson	t	{"canApproveListings":true,"canRejectListings":true,"canFlagListings":true,"canManageCategories":true,"canManageDuplicates":true,"canViewBusinessAccounts":false,"canUpdateBusinessInfo":false,"canManageNotifications":false,"canHandleSupport":false,"canManageCityWaitlists":false,"canViewRevenue":false,"canManageFeaturedSlots":false,"canManageSponsorship":false,"canAccessReports":false,"canManagePayments":false,"canManageAdmins":false,"canManageGlobalSettings":false,"canAccessSystemSettings":false,"canManageBranding":false,"canViewTechnicalLogs":false}	\N	2025-08-20 04:28:18.054	2025-08-20 04:28:18.054	super_admin
ce7f245e-284d-4140-b290-a314401bf372	lisa_moderator	lisa@nextupnearme.com	Moderator2024!	content_moderator	Lisa	Wilson	t	{"canApproveListings":true,"canRejectListings":true,"canFlagListings":true,"canManageCategories":true,"canManageDuplicates":true,"canViewBusinessAccounts":false,"canUpdateBusinessInfo":false,"canManageNotifications":false,"canHandleSupport":false,"canManageCityWaitlists":false,"canViewRevenue":false,"canManageFeaturedSlots":false,"canManageSponsorship":false,"canAccessReports":false,"canManagePayments":false,"canManageAdmins":false,"canManageGlobalSettings":false,"canAccessSystemSettings":false,"canManageBranding":false,"canViewTechnicalLogs":false}	\N	2025-08-20 04:28:37.286	2025-08-20 04:28:37.286	super_admin
cc3c353b-3c16-48f6-9153-8678b6aac2ee	admin_revenue	revenue@nextupnearme.com	Revenue2024!	revenue_manager	Alex	Revenue	t	{"canApproveListings":false,"canRejectListings":false,"canFlagListings":false,"canManageCategories":false,"canManageDuplicates":false,"canViewBusinessAccounts":false,"canUpdateBusinessInfo":false,"canManageNotifications":false,"canHandleSupport":false,"canManageCityWaitlists":false,"canViewRevenue":true,"canManageFeaturedSlots":true,"canManageSponsorship":true,"canAccessReports":true,"canManagePayments":true,"canManageAdmins":false,"canManageGlobalSettings":false,"canAccessSystemSettings":false,"canManageBranding":false,"canViewTechnicalLogs":false}	\N	2025-08-20 04:28:45.083	2025-08-20 04:28:45.083	super_admin
\.


--
-- Data for Name: alert_configs; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.alert_configs (id, alert_type, is_enabled, admin_emails, email_template, slack_webhook_url, cooldown_minutes, last_triggered_at, trigger_count, is_active, created_at, updated_at) FROM stdin;
183b48ce-8951-4a09-b71e-20206af06b98	new_business_submission	t	["admin@nextupnearme.com", "hello@nextupnearme.com"]	New business submission needs review	\N	15	\N	0	t	2025-08-20 05:21:43.813524	2025-08-20 05:21:43.813524
0631c9be-99bc-4926-96fe-c8c7b557aaf5	flagged_content	t	["admin@nextupnearme.com"]	Content has been flagged for review	\N	5	\N	0	t	2025-08-20 05:21:43.813524	2025-08-20 05:21:43.813524
\.


--
-- Data for Name: auth_tokens; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.auth_tokens (id, business_id, token, type, expires_at, used_at, created_at) FROM stdin;
09e18341-5b6c-4919-bf49-514bd0b933b4	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	3582b6a0c18a1c51ca2952a1536e897f9f557613e54b19b7c2f2d04e82ae43d8	auto_login	2025-08-27 05:51:56.322	\N	2025-08-27 05:41:56.355617
95e54856-6740-4a42-9ac5-1027710d2f5e	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	2289df75f897e1800312f7b9665d96eb7d357f94b2bfb42b03013bf57ef2c2c0	auto_login	2025-08-27 06:11:58.604	\N	2025-08-27 06:01:58.638307
097232c7-406d-4766-8548-b5beb38bfee9	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	96c68580358b531bf6457788c4198b7e41450d533b980a933f554799cd327856	auto_login	2025-08-27 06:12:00.98	\N	2025-08-27 06:02:01.013355
25c0183d-f52e-4e99-bc76-85bccac0ab28	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	c6b88424eac85b70cce7e9a88280455cc1b79c3e89611b98143277ef7045c24b	auto_login	2025-08-27 06:12:36.629	\N	2025-08-27 06:02:36.662333
631ac01c-2827-40f3-8ead-93c083d915e8	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	4db8ba785a9ae6d5e960e5ae263853c335b7aacaf497d946bb28373b8dccd8c7	auto_login	2025-08-27 06:14:43.991	\N	2025-08-27 06:04:44.024952
56de6107-40cf-4655-b040-94b1e0c57332	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	8b583a8d32a632f7b80acfc1e7ade83c6dfbd5b376c33222ea2048a27416544a	auto_login	2025-08-27 06:14:59.964	\N	2025-08-27 06:04:59.996264
3bbdec30-ac77-4cba-b801-f13e386297d6	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	0661d7160720e5ce461b8a91eb4140e9f7fe7a55914a9a6e412016e2ead5bfe2	auto_login	2025-08-27 06:15:15.319	\N	2025-08-27 06:05:15.353977
d2a14220-f78e-421a-807d-4e9982f34daf	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	49c69ff1bb13ee891ef3461529a2e5de17fd974e68c4f959c22dc90f1b683af5	auto_login	2025-08-27 06:15:38.609	\N	2025-08-27 06:05:38.642102
370f88cd-e2d0-43e9-8ee7-21e6ae45bae7	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	3ce96da2c06e4415267dade92d30c4336772a24f2313f2dce7b2ef6b3d0ced08	auto_login	2025-08-27 06:15:48.744	\N	2025-08-27 06:05:48.777539
874ded41-2f53-4986-9156-32a87563b208	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	803b0669051a8e327009a1c012bc9480c5fc067a3dbcad7844bf931788796718	auto_login	2025-08-27 06:16:09.868	\N	2025-08-27 06:06:09.900978
8bb7c7d8-b16a-40d3-9b3e-896364b123b7	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	38a52fdf06895f1f1b1f1197cc13fc4a4341d759b7c6b768a34d29e31fd3db76	auto_login	2025-08-27 06:24:01.703	2025-08-27 06:14:01.916	2025-08-27 06:14:01.737519
4de7ff13-c9ee-4c78-8370-6d953dc1175f	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	abdd8453ff60d4e12993ce2a732aad3c631de990fa101a173f8d5588f20e1870	auto_login	2025-08-27 06:24:16.452	\N	2025-08-27 06:14:16.485461
9db6eee1-25eb-47ba-9e24-d932141cc656	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	1c7ab55754e1b679762f6071f273e3cdfb028c57ffb579df5bed7139933bd418	auto_login	2025-08-27 06:26:18.814	2025-08-27 06:16:19.012	2025-08-27 06:16:18.847037
c1754d75-8061-4487-b20c-7f1e0f3a229c	b7e9bad9-e5a2-4240-9ab2-5bbf624533d9	4b8bbf38db9785030ed973649ad169583890a75e85aefd48aa5189980c60a9be	auto_login	2025-08-27 06:27:43.465	\N	2025-08-27 06:17:43.497972
8bb89c97-6fe9-43aa-abe3-b223971fa967	b7e9bad9-e5a2-4240-9ab2-5bbf624533d9	2655067fc53b8a6f66508724d88b7bce443adaf121ef9ae3d090d11c919b8567	auto_login	2025-08-27 06:27:45.88	2025-08-27 06:17:46.072	2025-08-27 06:17:45.913117
091f2485-542b-4bae-bcd2-4ec7b006fc8e	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	4b68b7cfe8509f82370ccb85af4be457a59453399fa2f5835e7ee88839aca4f1	auto_login	2025-08-27 07:12:26.565	\N	2025-08-27 07:02:26.598431
f9d9c195-515c-4679-8d99-29c241baf9d3	e503dfa1-c56d-4e3f-b37d-f3ca906d9b11	8ad23ecbb75479b76113b3402baac165931f7cb73a02922e8e859d9a7c84bdab	auto_login	2025-08-27 07:13:02.986	\N	2025-08-27 07:03:03.01937
1f5cb7dd-d0c6-4529-b800-f598530eba32	e503dfa1-c56d-4e3f-b37d-f3ca906d9b11	a1d21ecd5e70bd5f95b55f995abf1ca8f0f2fbbc863f0f1f2f4dbbd5da459315	auto_login	2025-08-27 07:13:06.19	2025-08-27 07:03:06.372	2025-08-27 07:03:06.222808
\.


--
-- Data for Name: business_accounts; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.business_accounts (id, business_id, email, password_hash, is_first_login, created_at, last_login_at) FROM stdin;
7b9c733a-4876-4a4c-8214-092dccddfa3f	66cad989-ba7d-4ab4-a45d-bd7d4e379365	info@kimptonshane.com	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
ad6016fa-a963-40ea-86b3-0dd4453acd00	51cf3e1e-c037-413e-8cfc-48e4f43588f7	info@littlesparrowatlanta.com	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
16f2ba14-f00f-49fd-84a6-c9b7aef3b677	437beedb-a93c-4fe2-8ec0-74444cf65a55	info@nadairatlanta.com	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
bb6b9a70-99ef-4107-a5a7-486952f129a4	7f0b5f3d-4069-40c3-bd37-1cc5f82ed457	info@atlantaartweek.co	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
90c772d1-3f32-4cd5-a8b6-732b2db726a1	05c9bd38-7531-4dca-9ffe-9beb30009044	info@vanleeuwenicecream.com	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
8cd2c8e0-9dff-4781-b8e5-d138efd1060f	6b4cc42b-05a3-49dc-b1af-a210c4c186be	bknemisis@gmail.com	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
11164eca-5e3c-4568-aa57-f71dce622b64	4d0c4a18-0705-4bc2-b31b-b141bc427ce0	info@lametroatlanta.com	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
a23f25ce-752f-4d27-96ff-0d909922dff4	34e59edc-bed5-43d1-943e-6d7b4b33df0d	info@vicesteakbar.com	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
feaf2cfc-26e1-4953-b890-5cc6bd74e308	04996b96-9382-47d6-8c21-44a464e5fb93	info@originhotelatlanta.com	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
cadc96a5-cac1-4f32-bd22-61cb8be51589	3824c771-6a5d-4f8c-b4e3-5c622095691c	info@brasseriemargot.com	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
9a795d43-28fc-40d2-817a-39f14001e5a9	19f26d81-9cf7-4f99-9d21-1590967ec167	info@obrushsushi.com	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
adeba430-ef65-4c7c-900d-fd57f113d165	695979d6-4c02-43e8-a3ea-489f4ed12cbe	info@cargill.com	$2b$10$dummy.hash.for.existing.featured.businesses.needs.reset	t	2025-08-27 02:15:23.010866	\N
4802e2c0-37dc-4461-92a5-4229f425b479	0e21eab5-d0bb-44b5-a309-72e041e59526	blackmanclean@example.com	$2b$10$qot6KiGQ.CTK5LDYXcu3WOGtOt9nRwy1Wrs/Ds1NHjaORpLN64Mqa	t	2025-08-27 04:07:16.176	\N
5b821270-e9e2-4f41-8aaf-cf6afeea19de	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	test@example.com	$2b$10$lsKaHMQU66X4kPfx1O5wyetiAdd26.wF7dobonROS1AdPfUm36Zx6	t	2025-08-27 05:34:02.938	\N
b01bf80b-71e1-46b4-9c9c-8291c2410271	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	test@example.com	$2b$10$AM77m7i6tAPC1tdBknIHju9ea4HT7JzeNVcqZHT/6RXonxgEfg6LS	t	2025-08-27 05:41:02.204	\N
32fafdff-9877-430e-94c6-666f1ca04919	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	test@example.com	$2b$10$fB1QDSWuFq.BIG.8lLFZOe5jvYPsoorrKPOJMQnpHVG2qVixoXSkO	t	2025-08-27 06:05:01.965	\N
c3094304-9067-4605-837b-e3eff44bcea8	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	test@example.com	$2b$10$93Q7FmL2HbsVbY1Ac7a0geHriMkwEqcxibjFGjcFHZxoemUVwsrBq	t	2025-08-27 06:05:17.496	\N
24de8424-aa7f-4fa2-8563-e33a5230428d	b7e9bad9-e5a2-4240-9ab2-5bbf624533d9	miami@example.com	$2b$10$a6Jn9c41X4LWjq3X1iHg5Oz8WIP82X6DUxmJ24RcuDho2m27KMNOy	t	2025-08-27 06:17:41.758	\N
70721fe5-0b9d-4b8e-9372-f218e09d8c92	e503dfa1-c56d-4e3f-b37d-f3ca906d9b11	complete@example.com	$2b$10$/Ws3cbQrOEozywRiqShGDOqWW5ZES7ALC6SdiUtzHlW6wOYXC3fOW	t	2025-08-27 07:03:01.314	\N
\.


--
-- Data for Name: businesses; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.businesses (id, name, description, category, address, city, state, zip_code, phone, email, website, opening_date, status, listing_type, tier, is_featured, is_just_opened, images, special_offers, submitted_at, expires_at, owner_name, owner_email, event_date, event_end_date, extended_visibility_days, is_sponsored, is_verified, flag_count, flag_reasons, last_status_change, social_media, category_flagged, admin_notes, status_history, duplicate_report_id, automatic_transitions, generic_description, business_password, business_login_created, last_login_at, analytics, list_date, like_count) FROM stdin;
3c4d9928-49d9-46ca-91f2-54428b87e566	Portillo's Kennesaw	Chicago-style hot dogs and Italian beef coming to Kennesaw, featuring authentic Chicago flavors and atmosphere.	Food & Drink	Kennesaw	Atlanta	GA	30144	(404) 555-0295	info@portillos.com	https://portillos.com	2025-11-15 00:00:00	approved	business	free	f	f	\N	\N	2025-08-23 22:54:30.26144	\N	Portillo's	info@portillos.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:30.26144	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.26144	0
4e3725e1-dfe6-4d67-9e45-e8f4a46b2309	Sugar Loaf	Popular farmers market biscuit stall going brick-and-mortar near La Semilla, serving breakfast/lunch including their famous Ethiopian-spiced dabo biscuits.	Food & Drink	Former Chick n' Cone space, Reynoldstown	Atlanta	GA	30316	(404) 555-0126	info@sugarloafatlanta.com	https://sugarloafatlanta.com	2025-10-01 00:00:00	approved	business	free	f	f	\N	\N	2025-08-23 22:25:27.564574	\N	Sugar Loaf Team	info@sugarloafatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:25:27.564574	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:25:27.564574	0
d53c9438-26f8-4172-aa3a-501fc7107ad4	Paws & Claws Pet Services	Full-service pet grooming, boarding, and daycare facility serving the Decatur community with loving care for your furry family.	Pet Services	789 Commerce Drive	Decatur	GA	30030	404-555-0800	woof@pawsandclawsatl.com	https://pawsandclawsatl.com	2025-08-25 00:00:00	approved	business	free	f	f	\N	\N	2025-08-22 02:27:09.294	\N	Dr. Amanda Foster	amanda@pawsandclawsatl.com	\N	\N	\N	f	t	0	[]	2025-08-22 02:27:09.294	{"instagram":"pawsandclawsatl","facebook":"pawsandclawspetservices"}	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-22 02:27:09.327428	0
af21ddd8-7abe-47e8-859e-f904d77305f1	Atlanta Dogwood Festival 2025	87th year celebration at Piedmont Park featuring fine arts market, international performances, live music, and Mimosa 5K. FREE admission.	Cultural	Piedmont Park	Atlanta	GA	30309	(404) 555-1020	info@dogwood.org	https://dogwood.org	2025-04-11 00:00:00	approved	event	free	t	f	\N	\N	2025-08-23 22:54:31.003871	\N	Atlanta Dogwood Festival	info@dogwood.org	2025-04-11 00:00:00	2025-04-13 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.003871	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.003871	0
1c2f4379-1efa-4143-b3c4-750e404d012e	Hotel Granada	Restored and modernized historic hotel with 120 rooms, combining historic charm with contemporary amenities.	Hotels	Various	Atlanta	GA	30309	(404) 555-0241	info@hotelgranada.com	https://hotelgranada.com	2024-08-15 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:48:38.864581	\N	Hotel Granada Team	info@hotelgranada.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:38.864581	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:38.864581	0
9b3d87bb-170a-4c2f-80d0-28fba21ac819	Tim Hortons Newnan	Tim Hortons location in Newnan with ribbon cutting celebration, expanding south of Atlanta metro area.	Food & Drink	2750 Highway 34 East	Atlanta	GA	30265	(404) 555-0255	info@timhortons.com	https://timhortons.com	2025-06-30 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:29.225505	\N	Abid Khutliwala	info@timhortons.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.225505	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.225505	0
66cad989-ba7d-4ab4-a45d-bd7d4e379365	Kimpton Shane Hotel	12-story boutique hotel in Midtown with 230 rooms, featuring modern amenities and upscale accommodations.	Hotels	Midtown	Atlanta	GA	30309	(404) 555-0240	info@kimptonshane.com	https://kimptonshane.com	2024-08-20 00:00:00	approved	business	tier3	t	f	\N	\N	2025-08-23 22:54:28.70275	\N	Kimpton Hotels Team	info@kimptonshane.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:28.70275	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:28.70275	0
132af084-b1ba-473b-a707-7f26da090f7d	HIP FIT	Pilates studio specializing in reformer classes at Ponce De Leon Place, offering small group sessions for personalized attention.	Fitness	742 Ponce De Leon Pl NE	Atlanta	GA	30306	(404) 323-3535	info@hipfitatlanta.com	https://hipfitatlanta.com	2025-01-10 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:28.552491	\N	HIP FIT Team	info@hipfitatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:28.552491	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:28.552491	0
8ce1b448-eb0a-446a-880e-4ccd805864ff	The Designery	Design studio concept offering interior design services, home furnishings, and custom design solutions for residential and commercial spaces.	Professional Services	Various	Atlanta	GA	30309	(404) 555-0235	info@thedesignery.com	https://thedesignery.com	2025-02-01 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:28.253593	\N	The Designery Team	info@thedesignery.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:28.253593	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:28.253593	0
5dd955f1-a4f5-4251-8451-07b3895ce3d4	Just Got 2 Have It	25th anniversary showroom at AmericasMart Building specializing in gifts and home accessories with unique finds and decor.	Shopping	40 John Portman Blvd NE, AmericasMart	Atlanta	GA	30303	(404) 555-0231	info@justgot2haveit.com	https://justgot2haveit.com	2025-01-14 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:27.956536	\N	Just Got 2 Have It Team	info@justgot2haveit.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:27.956536	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:27.956536	0
21916cb3-b115-4bcd-b190-552f0ec0050f	RReal Tacos	Home-grown taco chain in downtown Decatur, featuring locally-sourced ingredients and creative taco combinations.	Food & Drink	Downtown Decatur	Atlanta	GA	30030	(404) 555-0223	info@rrealtacos.com	https://rrealtacos.com	2025-02-20 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:27.360341	\N	RReal Tacos Team	info@rrealtacos.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:27.360341	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:27.360341	0
7e46c2d6-bb9a-44e2-aa72-6a8e4849e764	OKO	Filipino-Texan fusion restaurant in East Austin featuring traditional Filipino flavors with Texas BBQ influences and craft cocktails.	food-drink	1628 E 7th St, Austin, TX 78702	Austin	TX	78702	(512) 555-0231	hello@oko-austin.com	https://oko-austin.com	2024-10-25 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:36:02.361	\N	\N	chef@oko-austin.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:36:02.361	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:36:02.397557	0
ee7fd410-3feb-49f2-856b-50e51c3fd09b	citizenM Austin	Dutch design hotel brand opening first Austin location in Rainey Street district with modern rooms and rooftop bar overlooking Lady Bird Lake.	hospitality	70 Rainey St, Austin, TX 78701	Austin	TX	78701	(512) 555-0232	austin@citizenm.com	https://citizenm.com/austin	2024-12-12 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:36:06.685	\N	\N	manager@citizenm.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:36:06.685	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:36:06.721173	0
83b8776d-ea64-461d-8bc4-f179d65cf80b	Sushi Roku Austin	Upscale Japanese restaurant and sushi bar in The Domain featuring innovative rolls, robata grill, and extensive sake selection.	food-drink	11410 Century Oaks Terrace, Austin, TX 78758	Austin	TX	78758	(512) 555-0233	austin@sushiroku.com	https://sushiroku.com/austin	2024-09-30 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:36:10.907	\N	\N	manager@sushiroku.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:36:10.907	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:36:10.941486	0
946f06e4-36be-47f9-9cc2-1aaebb3abbba	San Diego Test Restaurant	Testing new city notification with San Diego	food-drink	456 Ocean Ave	San Diego	CA	92101	\N	\N	\N	2024-04-01 00:00:00	flagged	business	free	f	f	\N	\N	2025-08-25 23:54:42.531	\N	\N	test2@example.com	\N	\N	\N	f	f	0	\N	2025-08-25 23:54:42.531	\N	t	New category "food-drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-25 23:54:42.566601	0
5a27ab0c-b69e-4916-b34a-5e6f7cbffc63	Seattle Business	Another test	Tech Startup	456 Tech Ave	Seattle	WA	98101	\N	\N	\N	\N	flagged	business	free	f	f	\N	\N	2025-08-26 04:58:10.497	\N	\N	seattle@example.com	\N	\N	\N	f	f	0	\N	2025-08-26 04:58:10.497	\N	t	New category "Tech Startup" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 04:58:10.533056	0
3e8383cb-81eb-4021-8344-1766714ced61	Phoenix Test Business	Test fix again	Food & Drink	123 Test Ave	Phoenix	AZ	85001	\N	\N	\N	\N	flagged	business	free	f	f	\N	\N	2025-08-26 05:04:45.819	\N	\N	phoenix@example.com	\N	\N	\N	f	f	0	\N	2025-08-26 05:04:45.819	\N	t	New category "Food & Drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 05:04:45.852965	0
d753acb3-9272-4eba-92d8-7dd25c0efa9a	New Cleaning Company Or	dfgdfgdf	Cleaning Companies	145 Miami way	Orlando 	FL	32802	55667789			2025-08-28 00:00:00	live	business	tier2	f	f	\N	\N	2025-08-26 06:01:47.444	\N	New Cleaning Company Or		\N	\N	\N	f	f	0	\N	2025-08-26 06:15:34.496	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 06:01:47.478638	0
55dfe0de-c8c5-4e0a-974e-bee669d28bac	Mega clean	adfadsfsd	Cleaning Companies	123 sand st	Orlando 	FL	32802	676767676			2025-09-28 00:00:00	submitted	business	free	f	f	\N	\N	2025-08-26 05:39:48.995	\N	Mega clean		\N	\N	\N	f	f	0	\N	2025-08-26 06:06:36.285219	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 05:39:49.0287	0
2886c036-60e2-4643-b523-4e9ccea996d2	Night hawk cleaning	This is a test	Cleaning Companies	909 5th street	Orlando 	FL	32802	7654321234			2025-08-29 00:00:00	live	business	free	f	f	\N	\N	2025-08-26 06:26:52.761	\N	Night hawk cleaning		\N	\N	\N	f	f	0	\N	2025-08-26 06:41:51.489112	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 06:26:52.796087	0
8ac0a78b-e519-4949-bd8d-182ad5683555	ONE Musicfest 2025	Hip hop, EDM, reggae, funk, trap, house, alternative rock, and soul festival drawing 50,000+ music fans to Piedmont Park.	Music	Piedmont Park	Atlanta	GA	30309	(404) 555-1003	info@onemusicfest.com	https://onemusicfest.com	2025-10-25 00:00:00	approved	event	free	t	f	\N	\N	2025-08-23 22:54:30.557581	\N	ONE Musicfest	info@onemusicfest.com	2025-10-25 00:00:00	2025-10-26 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:30.557581	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.557581	0
b40c57c2-109b-4bda-8116-c4e1612276ab	SweetWater 420 Fest 2025	Annual music festival hosted by SweetWater Brewing Company featuring big-name bands, craft beer tastings, and environmental workshops.	Music	Pullman Yards	Atlanta	GA	30317	(404) 555-1002	info@sweetwater420fest.com	https://sweetwater420fest.com	2025-04-18 00:00:00	approved	event	free	t	f	\N	\N	2025-08-23 22:54:30.482812	\N	SweetWater Brewing Company	info@sweetwater420fest.com	2025-04-18 00:00:00	2025-04-20 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:30.482812	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.482812	0
3f2f08c7-81ae-4d04-a418-8510a147c37a	Casa Balam	Mexican steakhouse in former Ted's Montana Grill space in downtown Decatur, featuring premium cuts and authentic Mexican flavors.	Food & Drink	Downtown Decatur	Atlanta	GA	30030	(404) 555-0207	info@casabalam.com	https://casabalam.com	2024-08-25 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:44:40.077929	\N	Casa Balam Team	info@casabalam.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:40.077929	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:40.077929	0
51cf3e1e-c037-413e-8cfc-48e4f43588f7	Little Sparrow	Ford Fry's new French Brasserie offering classic French cuisine with modern touches in an elegant atmosphere.	Food & Drink	Various	Atlanta	GA	30309	(404) 555-0204	info@littlesparrowatlanta.com	https://littlesparrowatlanta.com	2024-10-15 00:00:00	approved	business	tier2	t	f	\N	\N	2025-08-23 22:44:39.856937	\N	Ford Fry	info@littlesparrowatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:39.856937	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:39.856937	0
437beedb-a93c-4fe2-8ec0-74444cf65a55	Nàdair	Chef Kevin Gillespie's Scottish-heritage restaurant featuring woodfire cooking and authentic Scottish flavors in a contemporary setting.	Food & Drink	1123 Zonolite Rd NE	Atlanta	GA	30306	(404) 555-0200	info@nadairatlanta.com	https://nadairatlanta.com	2024-05-15 00:00:00	approved	business	tier2	t	f	\N	\N	2025-08-23 22:44:39.56119	\N	Chef Kevin Gillespie	info@nadairatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:39.56119	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:39.56119	0
1463eb6e-8e44-4bc7-b86e-c5117f3c906d	Brazilian Bakery Cafe	Authentic Brazilian bakery and cafe on Roswell Road in Sandy Springs, featuring traditional Brazilian pastries and coffee.	Food & Drink	Roswell Road, Sandy Springs	Atlanta	GA	30328	(404) 555-0218	info@brazilianbakerycafe.com	https://brazilianbakerycafe.com	2025-02-05 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:44:40.90063	\N	Brazilian Bakery Team	info@brazilianbakerycafe.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:40.90063	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:40.90063	0
4bb6d750-81dc-421d-b649-8f85773aa508	La Santa Tacos & Bar	Mexican restaurant and tequila bar on Midtown Juniper Street, featuring authentic Mexican cuisine and extensive tequila selection.	Food & Drink	Juniper St, Midtown	Atlanta	GA	30309	(404) 555-0214	info@lasantatacosbar.com	https://lasantatacosbar.com	2025-02-01 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:44:40.602128	\N	La Santa Team	info@lasantatacosbar.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:40.602128	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:40.602128	0
20a874d0-2218-4edd-9b31-bfc63dcfe140	Betty Sue's	Brunch restaurant downtown Atlanta by Chef Baul/Bryant Williams, specializing in elevated Southern breakfast and brunch classics.	Food & Drink	Downtown Atlanta	Atlanta	GA	30303	(404) 555-0213	info@bettysuesatlanta.com	https://bettysuesatlanta.com	2025-01-05 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:44:40.528471	\N	Chef Baul/Bryant Williams	info@bettysuesatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:40.528471	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:40.528471	0
144d0590-fd24-4026-940c-bf8ea576b278	Studio 16	Private, one-on-one training facility featuring luxury private spaces with no crowds or waiting, focusing on personalized fitness experiences.	Fitness	Various	Atlanta	GA	30309	(404) 555-0238	info@studio16atlanta.com	https://studio16atlanta.com	2025-01-15 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:44:42.393332	\N	Studio 16 Team	info@studio16atlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:42.393332	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:42.393332	0
3d73489d-b08b-4b77-86b1-d64a927f66ed	Chef'Store	Wholesale grocery store for restaurants and caterers in Sandy Springs, owned by US Foods, featuring commercial-grade food supplies.	Shopping	Sandy Springs	Atlanta	GA	30328	(404) 555-0233	info@chefstore.com	https://chefstore.com	2025-02-08 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:44:42.025849	\N	US Foods Team	info@chefstore.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:42.025849	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:42.025849	0
22f5d98a-e3fd-4437-a11b-2e36e6e9f24c	Elevarre by Sagebrook Home	20,000 square foot wholesale home accessories showroom featuring elevated home decor and furnishings in a dynamic setting.	Shopping	24 John Portman Blvd NE, AmericasMart	Atlanta	GA	30303	(404) 555-0232	info@elevarre.com	https://elevarre.com	2025-01-13 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:44:41.9482	\N	Sagebrook Home Team	info@elevarre.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:41.9482	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:41.9482	0
ca229be6-e722-4ec5-86e2-b53dec355bbb	Houston Test Business	Test with better logging	Food & Drink	456 Debug St	Houston	TX	77001	\N	\N	\N	\N	flagged	business	free	f	f	\N	\N	2025-08-26 05:05:06.294	\N	\N	houston@example.com	\N	\N	\N	f	f	0	\N	2025-08-26 05:05:06.294	\N	t	New category "Food & Drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 05:05:06.330302	0
aedc5bdd-9f40-48b9-bd8a-21c179b63132	Complete Auto Test	\N	Services	999 Complete St	CompleteTest	TX	75001	555-9999	\N	\N	\N	featured	business	tier3	t	f	\N	\N	2025-08-27 02:22:49.89	\N	\N	complete@test.com	\N	\N	\N	f	f	0	\N	2025-08-27 02:22:49.89	\N	t	New category "Services" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 02:22:49.92474	0
07533906-65c6-4136-8cee-873b4fa5da2c	Test Orlando Cleaners	Test cleaning service	Cleaning Companies	456 Test St	Orlando	FL	32801	555-1234	test@example.com	\N	2025-10-01 00:00:00	under_review	business	free	f	f	\N	\N	2025-08-26 05:53:28.007	\N	Test Owner	owner@example.com	\N	\N	\N	f	f	0	\N	2025-08-26 05:53:28.007	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 05:53:28.042388	0
0d32dd72-924c-472a-ab28-5290034d5442	Cooper's Hawk Winery & Restaurants	Wine-focused restaurant chain featuring wine tastings, dining, and retail wine sales in an upscale casual atmosphere.	Food & Drink	Various	Atlanta	GA	30309	(404) 555-0227	info@coopershawk.com	https://coopershawk.com	2025-01-25 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:44:41.577246	\N	Cooper's Hawk Team	info@coopershawk.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:41.577246	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:41.577246	0
28af78b3-48de-4220-95b0-93ed72cae465	Tropical Smoothie Cafe	Healthy smoothie and food chain on Memorial Drive, featuring fresh smoothies, wraps, and healthy meal options.	Food & Drink	Memorial Drive	Atlanta	GA	30316	(404) 555-0225	info@tropicalsmoothie.com	https://tropicalsmoothie.com	2025-01-18 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:44:41.426283	\N	Tropical Smoothie Team	info@tropicalsmoothie.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:41.426283	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:41.426283	0
4ae02690-b552-4aca-ba09-315668e1167e	For Five Coffee Roasters	Queens-based coffee chain coming in Google building Midtown, featuring specialty coffee and artisan roasting.	Food & Drink	Google Building, Midtown	Atlanta	GA	30309	(404) 555-0224	info@forfivecoffee.com	https://forfivecoffee.com	2025-02-10 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:44:41.348009	\N	For Five Coffee Team	info@forfivecoffee.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:41.348009	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:41.348009	0
4d5702c0-fa39-428b-80e3-5b28729d883d	Ola cleaning	adfasdfsadfasd	Cleaning Companiesl	123 atlantic way st	Orlando 	FL	32802	32343245			2025-09-26 00:00:00	live	business	tier2	t	f	\N	\N	2025-08-26 04:58:54.874	\N	Ola cleaning		\N	\N	\N	f	f	0	\N	2025-08-26 04:58:54.874	{"facebook":"","instagram":"","twitter":"","linkedin":""}	t	New category "Cleaning Companiesl" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 04:58:54.90873	0
2950e242-ff86-4890-a5eb-d78a670335a9	Test FINAL Featured Limit	This should be BLOCKED	Food & Drink	123 Test St	Atlanta	GA	30301	555-0003	test4@example.com		\N	live	business	tier2	f	f	\N	\N	2025-08-27 04:31:41.174	\N	Test Owner 4	test4@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 04:31:41.174	{}	t	New category "Food & Drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 04:31:41.210936	0
03a91ea2-045e-4359-822d-08f7feec7781	FINAL Test - Enhanced Tier	This should work on Enhanced tier	Food & Drink	123 Test St	Atlanta	GA	30301	555-0007	enhanced@example.com		\N	flagged	business	tier2	f	f	\N	\N	2025-08-27 04:33:58.212	\N	Enhanced Test	enhanced@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 04:33:58.212	{}	t	New category "Food & Drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 04:33:58.246611	0
a98d47c0-8795-4f47-95c4-02ea226c4a62	TEST Enhanced Tier - Should WORK	Testing Enhanced tier still works	Food & Drink	123 Test St	Atlanta	GA	30301	555-0011	enhanced2@example.com		\N	flagged	business	tier2	f	f	\N	\N	2025-08-27 04:43:04.733	\N	Enhanced Test 2	enhanced2@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 04:43:04.733	{}	t	New category "Food & Drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 04:43:04.767735	0
89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	Test Featured Limit	Testing Featured limits	restaurants	123 Test St	Atlanta	GA	30301	555-0000	test@example.com		\N	featured	business	tier3	t	f	\N	\N	2025-08-27 04:28:47.821	\N	Test Owner	test@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 04:54:51.447	{}	t	New category "restaurants" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 04:28:47.853926	0
eeba0be8-1ec0-46bd-b0f5-f22058121cea	Spam Test 3	\N	restaurants	123 Spam St	Atlanta	GA	30301	555-SPAM	spam3@example.com	\N	\N	flagged	business	free	f	f	\N	\N	2025-08-27 06:16:51.658	\N	\N	spam3@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 06:16:51.658	\N	t	New category "restaurants" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 06:16:51.69935	0
f48152fc-bd2a-4eb0-a882-f375d542a4bb	Payment Flow Test	\N	restaurants	123 Payment St	Atlanta	GA	30301	555-TEST	paymenttest@example.com	\N	\N	live	business	tier2	f	f	\N	\N	2025-08-27 06:16:46.059	\N	\N	paymenttest@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 06:16:46.059	\N	t	New category "restaurants" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 06:16:46.095258	0
12f00484-f3a4-4d3b-855c-ac383d610bea	Security Test Business	\N	technology	123 Security St	Seattle	WA	98101	555-SEC1	security@example.com	\N	\N	flagged	business	free	f	f	\N	\N	2025-08-27 07:02:39.462	\N	\N	security@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 07:02:39.462	\N	t	New category "technology" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 07:02:39.497862	0
7f0b5f3d-4069-40c3-bd37-1cc5f82ed457	Atlanta Art Week 2025	Celebration of contemporary art in the Southeast featuring multiple venues including Clark Atlanta University Museum and Spelman Museum of Fine Art.	Arts	Multiple Venues	Atlanta	GA	30309	(404) 555-1030	info@atlantaartweek.co	https://atlantaartweek.co	2025-10-03 00:00:00	approved	event	tier3	t	f	\N	\N	2025-08-23 22:54:31.44859	\N	Atlanta Art Week	info@atlantaartweek.co	2025-10-03 00:00:00	2025-10-05 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.44859	{"facebook": "https://facebook.com/atlantaartweek", "instagram": "https://instagram.com/atlantaartweek", "twitter": "https://twitter.com/atlantaartweek"}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.44859	1
05c9bd38-7531-4dca-9ffe-9beb30009044	Van Leeuwen Ice Cream	Premium ice cream chain's first Georgia location in Ponce City Market, featuring unique flavors like strawberry matcha latte and dulce de leche caramel truffle.	Food & Drink	619 Ponce De Leon Ave. NE, Suite B109	Atlanta	GA	30308	(404) 555-0130	info@vanleeuwenicecream.com	https://vanleeuwenicecream.com	2025-07-20 00:00:00	approved	business	tier2	t	t	\N	\N	2025-08-23 22:48:35.42489	\N	Van Leeuwen Ice Cream	info@vanleeuwenicecream.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:35.42489	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:35.42489	0
e0d353e8-bcf5-48b4-b688-3907d08906ed	JapanFest 2025	Japanese food, anime, martial arts demonstrations, cultural performances, and traditional crafts at Gas South Convention Center.	Cultural	Gas South Convention Center	Atlanta	GA	30097	(404) 555-1025	info@japanfest.org	https://japanfest.org	2025-09-20 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:31.374674	\N	JapanFest	info@japanfest.org	2025-09-20 00:00:00	2025-09-21 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.374674	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.374674	0
a3a27a38-fbea-41ae-a2f4-5a1af83e72cb	Atlanta Food & Wine Festival 2025	Four-day culinary extravaganza featuring 200+ celebrated chefs, signature tasting tents, gourmet gatherings, and wine pairings with 'States of Motion' theme.	Food & Drink	The Home Depot Backyard	Atlanta	GA	30313	(404) 555-1010	info@atlfoodandwinefestival.com	https://atlfoodandwinefestival.com	2025-09-11 00:00:00	approved	event	free	t	f	\N	\N	2025-08-23 22:54:30.631732	\N	Atlanta Food & Wine Festival	info@atlfoodandwinefestival.com	2025-09-11 00:00:00	2025-09-14 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:30.631732	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.631732	0
208ba0f0-5d6e-4467-a9fb-881ace892992	La Mixteca Tamale House	Second Atlanta location serving authentic Oaxacan cuisine including handmade tamales and traditional Mexican dishes from the critically acclaimed restaurant.	Food & Drink	Chattahoochee Avenue	Atlanta	GA	30318	(404) 555-0132	info@lamixtecanatlanta.com	https://lamixtecanatlanta.com	2025-08-05 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:48:35.574281	\N	La Mixteca Team	info@lamixtecanatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:35.574281	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:35.574281	0
381d0334-a219-43a6-ac14-e7538608552c	Pink Lotus	The 11th metro Atlanta location from the 26 Thai Kitchen team, offering regional Thai dishes rarely found in US restaurants, including Miang Kham, Pla Neung Manao, and Kaeng Rawan.	Food & Drink	976 Brady Ave NW, Suite 110	Atlanta	GA	30318	(404) 555-0129	info@pinklotusthai.com	https://pinklotusthai.com	2025-07-15 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:48:35.350501	\N	26 Thai Kitchen Team	info@pinklotusthai.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:35.350501	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:35.350501	0
33db3b06-445f-4a12-9eff-79d6dd0702f5	Atlanta Arab Festival 2025	Arabic foods, cultural performances, music, and traditional arts celebrating Arab culture and heritage at the Alif Institute.	Cultural	Alif Institute	Atlanta	GA	30309	(404) 555-1024	info@atlantaarabfestival.com	https://atlantaarabfestival.com	2025-10-04 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:31.300652	\N	Alif Institute	info@atlantaarabfestival.com	2025-10-04 00:00:00	2025-10-05 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.300652	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.300652	0
66aa10b5-eb20-46c4-b156-420bd4172186	Slate	Shhshshhh	Physical Therapy Clinics	6 city lane	Jasper 	TX	87665	56457275	bknemisis@gmail.com		2025-08-30 00:00:00	pending	business	free	f	f	\N	\N	2025-08-26 20:15:57.666	\N	Slate	bknemisis@gmail.com	\N	\N	\N	f	f	0	\N	2025-08-26 20:16:04.841	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 20:15:57.699733	0
878bdca7-ac4d-4ad2-8414-ef0fa70a3c01	High	Bhhh	Skin Care Clinics	5 late street	Pittsburgh 	PA	56321	25852582	bknemisis@gmail.com		2025-08-30 00:00:00	pending	business	free	f	f	\N	\N	2025-08-26 20:19:04.748	\N	High	bknemisis@gmail.com	\N	\N	\N	f	f	0	\N	2025-08-26 20:19:09.867	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 20:19:04.781552	0
c60c744a-ba16-47d2-b428-7cebecdb21ab	Tu tike	Jhff	Meditation Centers	54 market st	Blink 	AZ	09754	35874125	bknemisis@gmail.com		2025-08-29 00:00:00	pending	business	free	f	f	\N	\N	2025-08-26 20:22:36.918	\N	Tu tike	bknemisis@gmail.com	\N	\N	\N	f	f	0	\N	2025-08-26 20:22:36.918	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 20:22:36.951356	0
41475749-cf6a-4419-a060-4bf43f7c05c2	Atlanta Greek Festival 2025	Authentic Greek foods, pastries, live music, and cultural performances at Annunciation Greek Orthodox Cathedral.	Cultural	Annunciation Greek Orthodox Cathedral	Atlanta	GA	30309	(404) 555-1023	info@atlantagreekfestival.org	https://atlantagreekfestival.org	2025-10-02 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:31.22672	\N	Annunciation Greek Orthodox Cathedral	info@atlantagreekfestival.org	2025-10-02 00:00:00	2025-10-05 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.22672	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.22672	0
4cafb9a9-fee2-4d8a-84aa-f641bbd5be30	Grant Park Summer Shade Festival	FREE festival featuring music, artist market, food market, and 5K run in historic Grant Park neighborhood.	Cultural	Grant Park	Atlanta	GA	30315	(404) 555-1022	info@grantparkfestival.com	https://grantparkfestival.com	2025-08-23 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:31.151946	\N	Grant Park Summer Shade	info@grantparkfestival.com	2025-08-23 00:00:00	2025-08-23 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.151946	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.151946	0
f4047a8a-ff1c-44e2-9b34-291f5d3582d4	Virginia Highland Summerfest 2025	Neighborhood festival featuring live bands, art vendors, food trucks, 5K race, and vibrant community atmosphere in Virginia-Highland.	Cultural	Virginia-Highland Neighborhood	Atlanta	GA	30306	(404) 555-1021	info@vahi.org	https://vahi.org	2025-06-06 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:31.077663	\N	Virginia Highland Civic Association	info@vahi.org	2025-06-06 00:00:00	2025-06-08 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.077663	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.077663	0
4633d4c5-749a-4e76-8663-b2480a46a736	Torchy's Tacos	Austin-based taco chain making its Atlanta debut in West Midtown with their famous creative taco combinations.	Food & Drink	West Midtown	Atlanta	GA	30318	(404) 555-0202	info@torchystacos.com	https://torchystacos.com	2024-08-10 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:48:35.873012	\N	Torchy's Tacos	info@torchystacos.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:35.873012	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:35.873012	0
da56df91-24e9-4aaa-bb8b-1ff3705e4166	Las Vegas Test Business	Test debug logging	Food & Drink	777 Debug Blvd	Las Vegas	NV	89101	\N	\N	\N	\N	flagged	business	free	f	f	\N	\N	2025-08-26 05:05:21.821	\N	\N	vegas@example.com	\N	\N	\N	f	f	0	\N	2025-08-26 05:05:21.821	\N	t	New category "Food & Drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 05:05:21.857079	0
0efadc52-3695-4c16-9dac-143e8af77388	rex	dfasdfd	Supermarkets & Specialty Grocers	567 big st	honalulu	HI	12345	56565656	bknemisis@gmail.com		2025-09-20 00:00:00	pending	business	free	f	f	\N	\N	2025-08-26 20:07:08.918	\N	rex	bknemisis@gmail.com	\N	\N	\N	f	f	0	\N	2025-08-26 20:07:08.918	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 20:07:08.951757	0
1a20b615-1688-4064-905e-f302737bdbbe	Bekky	Shhshs	Hair Salons	12 bexon Boulevard, Chicago, IL, USA	Chicago 	IL	10001	56457275	bknemisis@gmail.com		2025-08-30 00:00:00	pending	business	free	f	f	\N	\N	2025-08-26 20:11:48.336	\N	Bekky	bknemisis@gmail.com	\N	\N	\N	f	f	0	\N	2025-08-26 20:12:04.222	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 20:11:48.370318	0
bb13e184-2dc4-43d3-b70b-03d898985943	Building 	Bsbsbhs	Electricians	12 Haly ave	Bronx 	NY	09876	12345678	bknemisis@gmail.com		2025-09-27 00:00:00	pending	business	free	f	f	\N	\N	2025-08-27 00:02:35.36	\N	Building 	bknemisis@gmail.com	\N	\N	\N	f	f	0	\N	2025-08-27 00:02:42.832	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 00:02:35.393738	0
5e5c39d7-53a9-4552-868b-d77ba4c45664	Real Test Business	\N	Restaurants	123 Test St	TestCity	FL	33101	555-0123	\N	https://test.com	2025-09-01 00:00:00	pending	business	free	f	f	\N	\N	2025-08-27 02:21:03.235	\N	\N	test@email.com	\N	\N	\N	f	f	0	\N	2025-08-27 02:21:03.235	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 02:21:03.270739	0
a1e889e7-6cb3-4679-89e5-76e72062de12	Real Test Business	\N	Restaurants	123 Test St	TestCity	FL	33101	555-0123	\N	https://test.com	2025-09-01 00:00:00	pending	business	free	f	f	\N	\N	2025-08-27 02:21:04.102	\N	\N	test@email.com	\N	\N	\N	f	f	0	\N	2025-08-27 02:21:04.102	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 02:21:04.138913	0
6b4cc42b-05a3-49dc-b1af-a210c4c186be	Boggy	Hhhh	Barber Shops	12 lead dr	Leeds 	CT	76544	36523652	bknemisis@gmail.com		2025-08-29 00:00:00	approved	business	tier3	t	f	\N	\N	2025-08-26 20:35:48.521	\N	Boggy	bknemisis@gmail.com	\N	\N	\N	f	f	0	\N	2025-08-26 20:35:54.306	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 20:35:48.555321	0
95fe887b-ade5-4558-a23d-1f311a080e21	Fresh Featured Test	\N	Restaurants	111 Featured Ave	FeaturedCity	NY	10001	555-0130	\N	\N	\N	under_review	business	tier3	t	f	\N	\N	2025-08-27 02:30:05.586	\N	\N	featured@test.com	\N	\N	\N	f	f	0	\N	2025-08-27 02:30:05.586	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 02:30:05.630808	0
2ce15906-0976-44a1-a35d-b2b4d31fcb75	Final Verification Test	\N	Restaurants	777 Test Ave	FinalTest	FL	33101	555-0150	\N	\N	\N	pending	business	tier3	t	f	\N	\N	2025-08-27 02:37:09.59	\N	\N	final@test.com	\N	\N	\N	f	f	0	\N	2025-08-27 02:46:46.856	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 02:37:09.623153	0
e9054892-0aca-4590-956f-1bff49edc9aa	Test Atlanta Food Featured	Testing limits	Food & Drink	123 Test St	Atlanta	GA	30301	555-0001	test2@example.com		\N	live	business	tier2	f	f	\N	\N	2025-08-27 04:29:26.323	\N	Test Owner 2	test2@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 04:29:26.323	{}	t	New category "Food & Drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 04:29:26.359009	0
732c8b9a-75c8-44fb-a870-26f0e41dc6a1	Nando's Peri-Peri	South African chicken chain featuring flame-grilled peri-peri chicken with various spice levels and African-inspired sides.	Food & Drink	Various	Atlanta	GA	30309	(404) 555-0228	info@nandos.com	https://nandos.com	2025-02-15 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:48:37.820013	\N	Nando's Team	info@nandos.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:37.820013	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:37.820013	0
1bc716db-1790-4f53-ac45-5dc59940855c	Dips Kitchen	From-scratch dips and spreads at Krog Street Market, specializing in artisan dips, spreads, and accompanying snacks.	Food & Drink	Krog Street Market	Atlanta	GA	30307	(404) 555-0221	info@dipskitchen.com	https://dipskitchen.com	2025-02-01 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:48:37.295311	\N	Dips Kitchen Team	info@dipskitchen.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:37.295311	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:37.295311	0
76e22cfb-b787-4a6a-8e91-9701deb86beb	C&S Seafood and Oyster Bar	Relocated flagship restaurant to Galleria on the Park, featuring fresh seafood, oysters, and coastal cuisine.	Food & Drink	Galleria on the Park	Atlanta	GA	30339	(404) 555-0217	info@csseafood.com	https://csseafood.com	2025-01-15 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:48:36.996702	\N	C&S Seafood Team	info@csseafood.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:36.996702	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:36.996702	0
3053ba2d-6956-4796-bce5-6d14945f7ba5	Marrakech Express	Mediterranean and Moroccan restaurant with permanent location in Smyrna, featuring authentic North African and Mediterranean cuisine.	Food & Drink	Smyrna	Atlanta	GA	30080	(404) 555-0215	info@marrakechexpress.com	https://marrakechexpress.com	2025-01-25 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:48:36.846769	\N	Marrakech Express Team	info@marrakechexpress.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:36.846769	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:36.846769	0
71fcf9c9-84bf-4f37-bbbb-a9d195f69caa	Atlanta Film Festival 2025	Independent, international, and animated films festival providing platform for emerging talent and industry professionals.	Arts	Multiple Venues	Atlanta	GA	30309	(404) 555-1031	info@atlantafilmfestival.com	https://atlantafilmfestival.com	2025-04-24 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:31.597041	\N	Atlanta Film Festival	info@atlantafilmfestival.com	2025-04-24 00:00:00	2025-05-04 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.597041	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.597041	0
c8ceb301-199d-4344-aa35-f999d38c62dd	Pigs & Peaches BBQ Festival	BBQ competition and festival in Kennesaw featuring live music, beer, and competitive barbecue from across the region.	Food & Drink	United Bankshares Amphitheater, Kennesaw	Atlanta	GA	30144	(404) 555-1014	info@pigsandpeaches.com	https://pigsandpeaches.com	2025-08-15 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:30.92998	\N	Pigs & Peaches	info@pigsandpeaches.com	2025-08-15 00:00:00	2025-08-16 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:30.92998	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.92998	0
d4865551-f55d-4353-8e17-8f6c888df8d8	Atlanta Ice Cream Festival 2025	FREE family festival at Piedmont Park featuring ice cream vendors, live music, family activities, and wellness events.	Food & Drink	Piedmont Park	Atlanta	GA	30309	(404) 555-1013	info@atlantaicecreamfestival.com	https://atlantaicecreamfestival.com	2025-07-26 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:30.856402	\N	Atlanta Ice Cream Festival	info@atlantaicecreamfestival.com	2025-07-26 00:00:00	2025-07-26 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:30.856402	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.856402	0
54a38044-5e08-427a-b55d-0413e09492bf	BACH Fitness	Boutique functional fitness and HIIT studio owned by New Zealand-based owner, featuring constantly varied workouts and supportive community atmosphere.	Fitness	Various	Atlanta	GA	30309	(404) 555-0237	info@bachfitness.com	https://bachfitness.com	2025-01-20 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:48:38.49091	\N	BACH Fitness Team	info@bachfitness.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:38.49091	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:38.49091	0
85870189-4461-4244-ae99-70445b2dadef	Club Studio Brookhaven	Upscale fitness center replacing LA Fitness with 5 specialized studios including CS4 for running/skiing/rowing, yoga, cycling, boxing, and reformer pilates.	Fitness	755 Brookhaven Avenue	Atlanta	GA	30319	(404) 555-0236	info@clubstudiobrookhaven.com	https://clubstudiobrookhaven.com	2025-07-15 00:00:00	approved	business	free	t	f	\N	\N	2025-08-23 22:48:38.415747	\N	Fitness International LLC	info@clubstudiobrookhaven.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:38.415747	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:38.415747	0
cf85fdf2-3074-4866-aaa1-7bae03ee79b7	Atlanta Brunch Festival 2025	Two-day celebration at Atlantic Station featuring tasting portions from top Atlanta brunch spots, bloody marys, mimosas, and live music.	Food & Drink	Atlantic Station	Atlanta	GA	30363	(404) 555-1040	info@atlantabrunchfestival.com	https://atlantabrunchfestival.com	2025-03-01 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:31.671519	\N	Atlanta Brunch Festival	info@atlantabrunchfestival.com	2025-03-01 00:00:00	2025-03-02 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.671519	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.671519	0
32e1018a-a32e-4727-bf0d-0b5ae3f9f179	Cosmic Coffee & Beer Garden	East Austin coffee house and beer garden featuring locally-roasted coffee, craft beer, live music, and outdoor seating with food truck rotation.	food-drink	121 Pickle Rd, Austin, TX 78704	Austin	TX	78704	(512) 555-0234	hello@cosmiccoffeeaustin.com	https://cosmiccoffeeaustin.com	2024-08-12 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:36:13.964	\N	\N	owner@cosmiccoffeeaustin.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:36:13.964	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:36:13.998674	0
6656fbcc-44ad-4d7d-9677-02d99fc8f2a1	The Aperture	Mediterranean restaurant in Over-the-Rhine featuring modern takes on Greek, Italian, and Middle Eastern cuisine with craft cocktails.	food-drink	1222 Vine St, Cincinnati, OH 45202	Cincinnati	OH	45202	(513) 555-0240	info@aperturecincinnati.com	https://aperturecincinnati.com	2024-11-08 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:36:23.034	\N	\N	chef@aperturecincinnati.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:36:23.034	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:36:23.069585	0
3824c771-6a5d-4f8c-b4e3-5c622095691c	Brasserie Margot	French brasserie at Four Seasons Midtown by former Tiny Lou's chef Jon Novak, offering classic French cuisine with modern elegance.	Food & Drink	Four Seasons Midtown	Atlanta	GA	30309	(404) 555-0210	info@brasseriemargot.com	https://brasseriemargot.com	2024-12-15 00:00:00	approved	business	tier2	t	t	\N	\N	2025-08-23 22:44:40.301544	\N	Chef Jon Novak	info@brasseriemargot.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:40.301544	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:40.301544	0
4d0c4a18-0705-4bc2-b31b-b141bc427ce0	La Metro	Spanish tapas bar at Ponce City Market from Chef Hector Santiago, featuring authentic Spanish small plates and wine selection.	Food & Drink	Ponce City Market	Atlanta	GA	30308	(404) 555-0203	info@lametroatlanta.com	https://lametroatlanta.com	2024-10-05 00:00:00	approved	business	tier2	t	f	\N	\N	2025-08-23 22:54:25.871231	\N	Chef Hector Santiago	info@lametroatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:25.871231	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:25.871231	0
2ba2140d-9a85-4522-ad22-ddf60d4790e1	High Museum: Ryoji Ikeda Data-Verse Exhibition	Immersive video projections featuring data visualizations from NASA, CERN, and Human Genome Project in floor-to-ceiling displays.	Arts	High Museum of Art	Atlanta	GA	30309	(404) 733-4400	info@high.org	https://high.org	2025-03-07 00:00:00	approved	event	free	t	f	\N	\N	2025-08-23 22:54:31.523059	\N	High Museum of Art	info@high.org	2025-03-07 00:00:00	2025-08-10 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.523059	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.523059	0
16af25e8-5daa-477b-8953-c5974d9f50a1	Gene's BBQ	Viet-Cajun barbecue and comfort food bringing unique fusion flavors to East Lake with authentic preparations.	Food & Drink	2371 Hosea L Williams Dr SE	Atlanta	GA	30317	(404) 555-0201	info@genesbbqatlanta.com	https://genesbbqatlanta.com	2024-07-20 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:54:25.724967	\N	Gene's BBQ Team	info@genesbbqatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:25.724967	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:25.724967	0
84eb74d8-6b61-4b80-bf44-e76ef5d2d6ee	Enso Izakaya	Authentic Japanese izakaya featuring yakitori, ramen, and small plates cooked with traditional binchotan charcoal, located in the trendy Avondale Estates area.	Food & Drink	Olive & Pine, Avondale Estates	Atlanta	GA	30002	(404) 555-0133	info@ensoizakaya.com	https://ensoizakaya.com	2025-08-10 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:25.576043	\N	Enso Izakaya Team	info@ensoizakaya.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:25.576043	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:25.576043	0
015698f4-9828-4c6d-8182-40fb057809ed	Side Saddle Wine Saloon	Natural wine bar from Finca to Filter owner Kayla Bellman. 20-seat jewel box space with horseshoe bar along the Southside Beltline.	Food & Drink	680 Hamilton Avenue	Atlanta	GA	30312	(404) 555-0125	info@sidesaddlewine.com	https://sidesaddlewine.com	2025-12-01 00:00:00	approved	business	free	t	f	\N	\N	2025-08-23 22:54:25.127467	\N	Kayla Bellman	info@sidesaddlewine.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:25.127467	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:25.127467	0
65c4d3af-6506-4fb6-ad88-d80006410963	Market 166	Community-owned grocery store focused on local, fresh food options. Connecting Communities through food with a people-first approach and membership ownership opportunities.	Shopping	Atlanta Utility Works	Atlanta	GA	30309	(404) 555-0127	info@market166atlanta.com	https://market166atlanta.com	2025-01-25 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:25.053064	\N	Market 166 Community	info@market166atlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:25.053064	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:25.053064	0
34e59edc-bed5-43d1-943e-6d7b4b33df0d	Vice Steak Bar	From Chef Nick Leahy (formerly Nick's Westside), featuring steakhouse fare including family-style American wagyu platters at the upscale Heritage Walk development.	Food & Drink	3100 Heritage Walk	Atlanta	GA	30004	(404) 555-0131	info@vicesteakbar.com	https://vicesteakbar.com	2025-07-10 00:00:00	approved	business	tier2	t	t	\N	\N	2025-08-23 22:44:39.339495	\N	Chef Nick Leahy	info@vicesteakbar.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:44:39.339495	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:44:39.339495	1
d51221e1-f8d1-489d-a628-9d8be7a7699a	Final Test Auto	\N	Restaurants	456 Auto St	AutoTest	FL	33102	555-0124	\N	https://autotest.com	2025-09-05 00:00:00	pending	business	free	f	f	\N	\N	2025-08-27 02:22:02.353	\N	\N	auto@test.com	\N	\N	\N	f	f	0	\N	2025-08-27 02:22:02.353	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 02:22:02.391132	0
bf3eba3d-f6ae-4d9b-ade6-eaef7e7c3353	Test Business	Test	food-drink	123 Test St	Atlanta	GA	30309	555-1234	test@example.com	https://test.com	\N	flagged	business	free	f	f	\N	\N	2025-08-27 03:46:52.685	\N	Test Business	test@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 03:46:52.685	{"facebook":"","instagram":"","twitter":"","linkedin":""}	t	New category "food-drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 03:46:52.720127	0
5363eb89-8a49-4976-af4f-23eb96e18ed3	Ultimate Featured Test	\N	Technology	500 Ultimate Ave	UltimateTest	CA	90210	555-0140	\N	\N	\N	featured	business	tier3	t	f	\N	\N	2025-08-27 02:32:30.987	\N	\N	ultimate@test.com	\N	\N	\N	f	f	0	\N	2025-08-27 02:33:34.559394	\N	t	New category "Technology" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 02:32:31.024618	0
2f0e4750-d9f4-42f0-9431-386198f82b17	Real Test Business	A real test business	food-drink	456 Main St	Atlanta	GA	30309	555-9999	realtest@example.com	https://realtest.com	\N	flagged	business	free	f	f	\N	\N	2025-08-27 03:48:32.12	\N	Real Test Business	realtest@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 03:48:32.12	{"facebook":"","instagram":"","twitter":"","linkedin":""}	t	New category "food-drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 03:48:32.153686	0
2ebe5c22-6b02-440f-9877-e3a00f30a770	Taste of Atlanta Grand Tasting Midtown	Annual food festival featuring 20+ local restaurants, chef chats, cocktail demonstrations, and live music in Midtown Atlanta.	Food & Drink	Epicurean Hotel Atlanta	Atlanta	GA	30309	(404) 555-1012	info@tasteofatlanta.com	https://tasteofatlanta.com	2025-10-16 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:30.781317	\N	Taste of Atlanta	info@tasteofatlanta.com	2025-10-16 00:00:00	2025-10-16 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:30.781317	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.781317	0
397d904e-7650-403c-a08e-2c2b3e577094	Atlanta Jazz Festival 2025	FREE Memorial Day Weekend festival at Piedmont Park featuring 15+ artists over 3 days, part of the 'Summer of Jazz' series.	Music	Piedmont Park	Atlanta	GA	30309	(404) 555-1001	info@atlantajazzfestival.com	https://atlantajazzfestival.com	2025-05-24 00:00:00	approved	event	free	t	f	\N	\N	2025-08-23 22:54:30.409279	\N	Atlanta Jazz Festival	info@atlantajazzfestival.com	2025-05-24 00:00:00	2025-05-26 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:30.409279	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.409279	0
17c018ff-a246-4867-a766-1c57bc0f9693	Shaky Knees Music Festival 2025	Rock-focused festival featuring 60+ bands from world-renowned to up-and-coming artists, with Southern BBQ to vegetarian food options from local Atlanta trucks.	Music	Piedmont Park	Atlanta	GA	30309	(404) 555-1000	info@shakykneesfestival.com	https://shakykneesfestival.com	2025-09-19 00:00:00	approved	event	free	t	f	\N	\N	2025-08-23 22:54:30.335168	\N	Shaky Knees Festival	info@shakykneesfestival.com	2025-09-19 00:00:00	2025-09-21 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:30.335168	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.335168	0
f2fa0cdf-6e2f-438f-b325-e5284773e6c4	Raising Cane's Kennesaw	Raising Cane's location coming to Kennesaw, bringing their cult-favorite chicken fingers and secret Cane's sauce to northwest Atlanta.	Food & Drink	Kennesaw	Atlanta	GA	30144	(404) 555-0294	info@raisingcanes.com	https://raisingcanes.com	2025-12-01 00:00:00	approved	business	free	f	f	\N	\N	2025-08-23 22:54:30.18743	\N	Raising Cane's	info@raisingcanes.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:30.18743	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.18743	0
e3a448dc-f255-437f-ad47-7e7cd0aaa004	Raising Cane's Conyers	Raising Cane's chicken finger restaurant coming to Conyers, featuring their simple menu of premium chicken fingers.	Food & Drink	Conyers	Atlanta	GA	30012	(404) 555-0293	info@raisingcanes.com	https://raisingcanes.com	2025-11-01 00:00:00	approved	business	free	f	f	\N	\N	2025-08-23 22:54:30.112646	\N	Raising Cane's	info@raisingcanes.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:30.112646	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.112646	0
50b42bbf-4df5-49f5-817a-72e4c8d7fc9e	Raising Cane's Cumming	Louisiana-based chicken finger chain expanding to Cumming with their famous chicken fingers, crinkle-cut fries, and Cane's sauce.	Food & Drink	Cumming	Atlanta	GA	30041	(404) 555-0292	info@raisingcanes.com	https://raisingcanes.com	2025-10-01 00:00:00	approved	business	free	f	f	\N	\N	2025-08-23 22:54:30.038459	\N	Raising Cane's	info@raisingcanes.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:30.038459	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.038459	0
9fb5b0e2-a4f2-448d-8922-15f26acf5fa9	Van Leeuwen Ice Cream Dunwoody	Van Leeuwen's second Georgia location expanding to Dunwoody, bringing artisan ice cream to north Atlanta suburbs.	Food & Drink	Dunwoody	Atlanta	GA	30338	(404) 555-0291	info@vanleeuwenicecream.com	https://vanleeuwenicecream.com	2025-09-01 00:00:00	approved	business	free	f	f	\N	\N	2025-08-23 22:54:29.965034	\N	Van Leeuwen Team	info@vanleeuwenicecream.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.965034	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.965034	0
f7b216d3-9c4f-4883-a1ee-7177d828d098	AIG Innovation Hub	Fortune 100 company's collaborative workspace in Brookhaven's Perimeter Summit for testing new insurance processes and AI solutions.	Professional Services	Perimeter Summit, Brookhaven	Atlanta	GA	30319	(404) 555-0281	info@aig.com	https://aig.com	2026-03-01 00:00:00	approved	business	free	t	f	\N	\N	2025-08-23 22:54:29.816624	\N	AIG	info@aig.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.816624	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.816624	0
46f6c11a-5b0b-48ad-aa01-d7357e89d084	Carbon Performance Westside	33,500 square foot fitness club from Tennessee in converted Westside Paper factory, featuring top equipment and wellness amenities.	Fitness	Westside Paper	Atlanta	GA	30318	(404) 555-0271	info@carbonperformance.com	https://carbonperformance.com	2025-09-01 00:00:00	approved	business	free	t	f	\N	\N	2025-08-23 22:54:29.668509	\N	Brent and Victoria Laffey	info@carbonperformance.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.668509	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.668509	0
35d33f4c-68e2-4e94-9e25-86581e8bdd3f	Trader Joe's Peachtree City	First Trader Joe's outside immediate metro Atlanta area, replacing Books-A-Million at The Avenue Peachtree City.	Shopping	258 City Circle, The Avenue Peachtree City	Atlanta	GA	30269	(404) 555-0262	info@traderjoes.com	https://traderjoes.com	2025-08-01 00:00:00	approved	business	free	f	f	\N	\N	2025-08-23 22:54:29.520388	\N	Trader Joe's Company	info@traderjoes.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.520388	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.520388	0
c2cfeea3-2c5f-47a1-9c84-59d3e02bfc6d	Babychan	Japanese-inspired café and coffee shop in Germantown from the award-winning Kisser team. Features freshly baked pastries, artisanal coffee, and Japanese-style breakfast items.	food-drink	810 Neuhoff Ave, Nashville, TN 37203	Nashville	TN	37203	(615) 555-0198	info@babychannashville.com	https://babychannashville.com	2024-12-15 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:05:07.188	\N	\N	owner@babychannashville.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:05:07.188	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:05:07.441879	0
4d09879d-2766-41e4-95ad-38612d237aca	Javelina	Indigenous restaurant by the Shoshone-Paiute Tribes featuring modern takes on traditional Native American cuisine with seasonal ingredients.	food-drink	1522 SE Division St, Portland, OR 97202	Portland	OR	97202	(503) 555-0220	info@javelina-pdx.com	https://javelina-pdx.com	2024-11-25 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:35:02.57	\N	\N	chef@javelina-pdx.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:35:02.57	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:35:02.831545	0
f9c5acbd-6e1c-4e58-938d-8b20a4c900eb	Monty Bar & Grill	Alberta Arts District neighborhood spot serving elevated pub fare with creative burgers, craft cocktails, and local beer selection.	food-drink	1638 NE Alberta St, Portland, OR 97211	Portland	OR	97211	(503) 555-0221	hello@montybar.com	https://montybar.com	2024-10-12 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:35:06.193	\N	\N	owner@montybar.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:35:06.193	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:35:06.228223	0
978f373f-df43-4612-9c24-02c994bcd0c7	Lansdowne Social	Pearl District wine bar and restaurant with French-influenced cuisine, extensive wine list, and intimate atmosphere for date nights.	food-drink	1202 NW Lovejoy St, Portland, OR 97209	Portland	OR	97209	(503) 555-0222	reservations@lansdownesocial.com	https://lansdownesocial.com	2024-09-28 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:35:11.704	\N	\N	chef@lansdownesocial.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:35:11.704	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:35:11.737908	0
305cd477-1cc9-4985-8a15-918f3f42c169	Taste of Soul Atlanta 2025	FREE festival celebrating soul and Southern food with live music, art, games, and business conference near Mercedes-Benz Stadium.	Food & Drink	West Downtown	Atlanta	GA	30313	(404) 555-1011	info@tasteofsoulatlanta.com	https://tasteofsoulatlanta.com	2025-08-30 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:30.706854	\N	Taste of Soul Atlanta	info@tasteofsoulatlanta.com	2025-08-30 00:00:00	2025-08-31 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:30.706854	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:30.706854	0
91b585d1-31ca-48f0-82cd-c5dcba6df7c8	Boqueria	Barcelona-inspired tapas restaurant at Colony Square Midtown, featuring authentic Spanish tapas and paella.	Food & Drink	Colony Square, Midtown	Atlanta	GA	30309	(404) 555-0226	info@boqueriaatlanta.com	https://boqueriaatlanta.com	2025-02-01 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:27.583598	\N	Boqueria Team	info@boqueriaatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:27.583598	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:27.583598	0
03d9c6a9-6a86-4008-8f54-0b23309e7b27	Boodle Fight	Filipino restaurant at Pullman Yards Kirkwood, featuring authentic Filipino cuisine and traditional communal dining experiences.	Food & Drink	Pullman Yards, Kirkwood	Atlanta	GA	30317	(404) 555-0222	info@boodlefight.com	https://boodlefight.com	2025-02-15 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:27.286233	\N	Boodle Fight Team	info@boodlefight.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:27.286233	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:27.286233	0
0b5632e4-161c-4c49-aaed-d5d13fe2b276	SKOL Brewing	Viking-themed brewery and restaurant in Downtown Atlanta, featuring craft beers and Nordic-inspired pub fare.	Food & Drink	Downtown Atlanta	Atlanta	GA	30303	(404) 555-0220	info@skolbrewing.com	https://skolbrewing.com	2025-01-20 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:27.137656	\N	SKOL Brewing Team	info@skolbrewing.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:27.137656	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:27.137656	0
1af3a987-77d4-40fe-94bf-27d8314d1faf	Sola Salons	Premier salon suites concept at Sandy Springs Circle NE, featuring independent beauty professionals in upscale private suites.	Health & Beauty	Sandy Springs Circle NE	Atlanta	GA	30328	(404) 555-0234	info@solasalons.com	https://solasalons.com	2025-02-12 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:48:38.266321	\N	Sola Salons Team	info@solasalons.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:38.266321	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:38.266321	0
0f8c3891-4a91-43f1-83c4-ac3fe842d680	Madre Salva	Peruvian fusion and ceviche bar at Uptown Atlanta Lindbergh, featuring authentic Peruvian flavors and fresh seafood preparations.	Food & Drink	Uptown Atlanta Lindbergh	Atlanta	GA	30324	(404) 555-0212	info@madresalva.com	https://madresalva.com	2025-01-20 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:48:36.622511	\N	Madre Salva Team	info@madresalva.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:36.622511	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:36.622511	0
30b07be5-9103-46a2-a10c-03eaa8abf65d	Avize	Alps-inspired restaurant in former Nick's Westside space, bringing mountain cuisine and European alpine flavors to Atlanta.	Food & Drink	Former Nick's Westside space	Atlanta	GA	30318	(404) 555-0211	info@avizeatlanta.com	https://avizeatlanta.com	2025-01-10 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:48:36.547232	\N	Avize Team	info@avizeatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:36.547232	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:36.547232	0
53ed4269-d560-46c5-997c-fd13bd582fc8	Auburn Angel	Restaurant in historic Sweet Auburn neighborhood celebrating African American culinary heritage with modern interpretations.	Food & Drink	Sweet Auburn	Atlanta	GA	30312	(404) 555-0208	info@auburnangel.com	https://auburnangel.com	2024-09-05 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:48:36.322654	\N	Auburn Angel Team	info@auburnangel.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:36.322654	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:36.322654	0
3b10b184-905b-4c10-aeb0-947bbdeb93e1	Delbar	Middle Eastern restaurant's third Atlanta location in Buckhead, featuring authentic Persian and Mediterranean cuisine.	Food & Drink	3060 Peachtree Rd	Atlanta	GA	30305	(404) 555-0205	info@delbarrestaurant.com	https://delbarrestaurant.com	2024-11-10 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:48:36.09779	\N	Delbar Team	info@delbarrestaurant.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:36.09779	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:36.09779	0
0fa873b8-6193-4479-9c09-1b1c760e43c2	Candleporium Fragrance House	Premium candle boutique with custom candle-making bar. Locally sourced and national high-end brand candles with custom candle-making classes for date nights and events.	Shopping	232 19th Street NW Suite 7130, Atlantic Station	Atlanta	GA	30363	(404) 555-0128	info@candleporium.com	https://candleporium.com	2025-01-15 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:48:35.275564	\N	Candleporium Team	info@candleporium.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:35.275564	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:35.275564	0
0c2e4248-1594-42b3-b735-112bb223983c	Madeira Park Wine Bar	Wine-focused establishment from Chef Steven Satterfield (Miller Union) and partner Neal McCarthy, featuring an extensive wine program and sophisticated small plates.	Food & Drink	640 North Highland Avenue	Atlanta	GA	30312	(404) 555-0123	info@madeiraparkwinebar.com	https://madeiraparkwinebar.com	2025-12-15 00:00:00	approved	business	free	f	f	\N	\N	2025-08-23 22:48:34.975671	\N	Steven Satterfield & Neal McCarthy	info@madeiraparkwinebar.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:34.975671	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:34.975671	0
04996b96-9382-47d6-8c21-44a464e5fb93	Origin Hotel	Boutique hotel with 122 rooms in Historic South Downtown, converted from 1950s office building with striking 50-foot art installation.	Hotels	Historic South Downtown	Atlanta	GA	30303	(404) 555-0239	info@originhotelatlanta.com	https://originhotelatlanta.com	2024-07-15 00:00:00	approved	business	tier2	t	f	\N	\N	2025-08-23 22:48:38.71665	\N	Origin Hotel Team	info@originhotelatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:48:38.71665	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:48:38.71665	0
53a59c09-6ec0-4719-b875-c6eec82b1ad9	Junior	French cuisine with Basque influences from Chef Philip Krajeck of the Rolf and Daughters team. Sophisticated dining featuring seasonal ingredients and classic techniques.	food-drink	1200 5th Ave N, Nashville, TN 37208	Nashville	TN	37208	(615) 555-0199	reservations@juniornashville.com	https://juniornashville.com	2024-11-20 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:05:12.252	\N	\N	chef@juniornashville.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:05:12.252	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:05:12.288228	0
75d44878-aaaa-4605-907f-596c929967ed	Turkey And The Wolf	East Nashville location of the famous New Orleans sandwich shop known for creative takes on classic sandwiches and bold flavors.	food-drink	1411 McGavock Pike, Nashville, TN 37216	Nashville	TN	37216	(615) 555-0200	nashville@turkeyandthewolf.com	https://turkeyandthewolf.com	2024-10-08 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:05:16.546	\N	\N	owner@turkeyandthewolf.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:05:16.546	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:05:16.580998	0
8e4af92f-ba47-4be8-a1ac-f4dcefef1fce	Trader Joe's Chastain Park	Second Sandy Springs Trader Joe's location in Chastain Market, featuring unique finds, specialty products, and affordable gourmet items.	Shopping	4600 Roswell Road NE, Chastain Market	Atlanta	GA	30342	(404) 555-0260	info@traderjoes.com	https://traderjoes.com	2024-11-01 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:54:29.372879	\N	Trader Joe's Company	info@traderjoes.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.372879	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.372879	0
96782f07-58b9-4930-bd96-cc86ccd50c45	Tim Hortons Hampton	First Tim Hortons in Henry County under construction, bringing Canadian coffee and fresh baked goods to the area.	Food & Drink	2700 Highway 20 West	Atlanta	GA	30228	(404) 555-0256	info@timhortons.com	https://timhortons.com	2025-09-01 00:00:00	approved	business	free	f	f	\N	\N	2025-08-23 22:54:29.298995	\N	Royal Seven	info@timhortons.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.298995	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.298995	0
1f0faa0f-325d-48d1-8a20-3c983478d6c9	Rails	Los Angeles lifestyle brand's first Southeast location at Buckhead Village, featuring California coastal fashion and lifestyle products.	Shopping	Buckhead Village	Atlanta	GA	30305	(404) 555-0230	info@railsclothing.com	https://railsclothing.com	2025-01-10 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:27.880745	\N	Rails Team	info@railsclothing.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:27.880745	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:27.880745	0
06f49927-f6df-4426-b477-f55c95ebd1bb	Sucré	New Orleans patisserie in Brookhaven, featuring authentic French pastries, gelato, and New Orleans-style confections.	Food & Drink	Brookhaven	Atlanta	GA	30319	(404) 555-0229	info@sucreatlanta.com	https://sucreatlanta.com	2025-02-10 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:27.805654	\N	Sucré Team	info@sucreatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:27.805654	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:27.805654	0
beaf4c32-0b32-43d2-9567-5bac51529fdc	Heaps	New Zealand hand pies and snacks in Decatur, bringing authentic Kiwi flavors and artisan handheld pastries to Atlanta.	Food & Drink	Decatur	Atlanta	GA	30030	(404) 555-0219	info@heapsatlanta.com	https://heapsatlanta.com	2025-01-30 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:27.063665	\N	Heaps Team	info@heapsatlanta.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:27.063665	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:27.063665	0
4a4183ef-e8b9-4e1b-8d8f-58ca3b844183	Kitchen & Kocktails	Southern comfort food restaurant at Perimeter Mall, featuring elevated Southern classics and creative cocktails.	Food & Drink	Perimeter Mall	Atlanta	GA	30346	(404) 555-0216	info@kitchenkocktails.com	https://kitchenkocktails.com	2025-02-10 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:26.840285	\N	Kitchen & Kocktails Team	info@kitchenkocktails.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:26.840285	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:26.840285	0
26ed8d71-ff5c-4882-845d-7629709f9be0	Jerks Caribbean Grill	Fast-casual Jamaican spot in Brookhaven from Chef Rob's Cafe team, featuring authentic Caribbean flavors and jerk specialties.	Food & Drink	Brookhaven	Atlanta	GA	30319	(404) 555-0209	info@jerkscaribbean.com	https://jerkscaribbean.com	2024-07-30 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:54:26.31978	\N	Chef Rob's Team	info@jerkscaribbean.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:26.31978	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:26.31978	0
19f26d81-9cf7-4f99-9d21-1590967ec167	O by Brush Sushi	Omakase experience in Buckhead that earned a Michelin star in 2024, offering premium Japanese sushi artistry.	Food & Drink	Buckhead	Atlanta	GA	30305	(404) 555-0206	info@obrushsushi.com	https://obrushsushi.com	2024-09-20 00:00:00	approved	business	tier3	t	f	\N	\N	2025-08-23 22:54:26.096891	\N	O by Brush Team	info@obrushsushi.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:26.096891	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:26.096891	0
e37ca433-5d5d-4f5a-a0d1-796380da5e7e	V Modern Italian	Elevated Italian fare and creative brunch under Michelin-starred Chef Stefano Ciotti in The Gulch. Features handmade pasta, authentic Italian techniques.	food-drink	505 Broadway, Nashville, TN 37203	Nashville	TN	37203	(615) 555-0201	info@vmodernitalian.com	https://vmodernitalian.com	2024-09-22 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:05:21.214	\N	\N	chef@vmodernitalian.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:05:21.214	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:05:21.249614	0
47829a4a-e23d-46c8-85cc-9652efa1f310	Benji Bagels East Nashville	Second location of the popular bagel shop featuring hand-rolled bagels, house-made schmears, and breakfast sandwiches made fresh daily.	food-drink	1006 Woodland St, Nashville, TN 37206	Nashville	TN	37206	(615) 555-0202	eastnashville@benjisbagels.com	https://benjisbagels.com	2024-08-15 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:05:25.122	\N	\N	owner@benjisbagels.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:05:25.122	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:05:25.157016	0
1dd9cf8c-9241-4da0-832a-74306016d80f	Kann Restaurant	Gregory Goulds highly anticipated Haitian restaurant in Kenton featuring traditional Caribbean flavors with modern Portland influences.	food-drink	2603 N Lombard St, Portland, OR 97217	Portland	OR	97217	(503) 555-0223	info@kann-restaurant.com	https://kann-restaurant.com	2024-12-05 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:35:16.023	\N	\N	chef@kann-restaurant.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:35:16.023	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:35:16.056786	0
438582d7-947a-46e6-9b25-2515b09bbaff	Salt & Straw Eastside	New Eastside location of Portlands famous artisanal ice cream shop featuring rotating seasonal flavors and locally-sourced ingredients.	food-drink	2035 SE Division St, Portland, OR 97214	Portland	OR	97214	(503) 555-0224	eastside@saltandstraw.com	https://saltandstraw.com	2024-08-20 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:35:20.444	\N	\N	owner@saltandstraw.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:35:20.444	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:35:20.480437	0
7121d17b-a0da-4db2-9043-cd939febb441	Young Buck Deli	Gourmet sandwich shop in Downtown Cincinnati featuring house-cured meats, artisan breads, and creative sandwich combinations with local ingredients.	food-drink	815 Race St, Cincinnati, OH 45202	Cincinnati	OH	45202	(513) 555-0241	hello@youngbuckdeli.com	https://youngbuckdeli.com	2024-10-18 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:39:04.23	\N	\N	owner@youngbuckdeli.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:39:04.23	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:39:04.493177	0
cc31235b-ad85-4b56-a064-0b6e13f5d4cf	Carmelos Italian	Family-owned Italian restaurant in Mount Adams featuring traditional recipes, house-made pasta, and extensive wine list with Tuscan influences.	food-drink	1205 St. Gregory St, Cincinnati, OH 45202	Cincinnati	OH	45202	(513) 555-0242	reservations@carmelositalian.com	https://carmelositalian.com	2024-09-20 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:39:08.634	\N	\N	family@carmelositalian.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:39:08.634	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:39:08.668324	0
dbe91470-04c8-4404-8b4e-c26ac0ae5c1a	Tim Hortons Jonesboro	First Clayton County Tim Hortons location on major highway, offering convenient breakfast and coffee options for commuters.	Food & Drink	Tara Blvd/Hwy 19/41	Atlanta	GA	30236	(404) 555-0252	info@timhortons.com	https://timhortons.com	2024-11-15 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:54:29.001871	\N	Abid Khutliwala	info@timhortons.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.001871	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.001871	0
245f61a0-7f95-4fc3-b929-82221adf2785	Van Leeuwen Ice Cream Ponce City Market	First Georgia location of premium ice cream chain at Ponce City Market, featuring artisan ice cream and unique flavors.	Food & Drink	Ponce City Market	Atlanta	GA	30308	(404) 555-0290	info@vanleeuwenicecream.com	https://vanleeuwenicecream.com	2025-07-15 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:54:29.890984	\N	Van Leeuwen Team	info@vanleeuwenicecream.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.890984	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.890984	0
695979d6-4c02-43e8-a3ea-489f4ed12cbe	Cargill Digital Technology Hub	Tech hub in Midtown's Tech Square housing 400 employees focused on supply chain reliability, sustainability, and AI innovation.	Professional Services	Spring Street, Tech Square	Atlanta	GA	30309	(404) 555-0280	info@cargill.com	https://cargill.com	2024-06-01 00:00:00	approved	business	tier3	t	f	\N	\N	2025-08-23 22:54:29.742394	\N	Cargill Inc.	info@cargill.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.742394	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.742394	0
d654bba6-c794-4c8e-8119-4c961391571f	Tim Hortons Fairburn	Tim Hortons location in Fairburn featuring drive-thru service, fresh-baked goods, and signature Canadian coffee blends.	Food & Drink	7940 Senoia Road	Atlanta	GA	30213	(404) 555-0251	info@timhortons.com	https://timhortons.com	2024-04-12 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:54:28.927384	\N	Abid Khutliwala	info@timhortons.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:28.927384	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:28.927384	0
769cc9b8-2cc0-40ac-89b2-6d856ae0dea4	Tim Hortons Midtown	Canadian coffee and donut chain's first Atlanta location, featuring fresh-baked donuts, premium coffee, and signature breakfast items.	Food & Drink	610 Spring St NW	Atlanta	GA	30309	(404) 555-0250	info@timhortons.com	https://timhortons.com	2023-12-31 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:54:28.851828	\N	Alisha Alibhai	info@timhortons.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:28.851828	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:28.851828	0
bd837ff3-1937-43d7-a809-aeb22ad36bf4	Fitness Connection Stone Mountain	50,000 square foot fitness facility with cardio machines, strength training, basketball courts, and infrared saunas.	Fitness	5370 US Hwy 78	Atlanta	GA	30087	(404) 555-0270	info@fitnessconnection.com	https://fitnessconnection.com	2024-02-14 00:00:00	approved	business	tier2	f	f	\N	\N	2025-08-23 22:54:29.594594	\N	Fitness Connection	info@fitnessconnection.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.594594	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.594594	0
301887fa-f7bf-4585-95ca-f7a8259f776a	Trader Joe's Halcyon	Trader Joe's at Halcyon mixed-use development in Alpharetta, bringing unique grocery experience to north Atlanta suburbs.	Shopping	6365 Halcyon Way	Atlanta	GA	30005	(404) 555-0261	info@traderjoes.com	https://traderjoes.com	2024-12-13 00:00:00	approved	business	tier2	f	t	\N	\N	2025-08-23 22:54:29.446767	\N	Trader Joe's Company	info@traderjoes.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.446767	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.446767	0
73015158-d849-4054-8ea9-77634400b780	Curry Boys	Thai and Texas BBQ mashup in East Nashville serving hot links with queso and brisket bowls in curry. Creative fusion concept from old Lou space.	food-drink	1234 Gallatin Ave, Nashville, TN 37206	Nashville	TN	37206	(615) 555-0203	info@curryboysnashville.com	https://curryboysnashville.com	2024-11-30 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:05:42.32	\N	\N	chef@curryboysnashville.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:05:42.32	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:05:42.604896	0
0da35f81-55f6-4017-86ca-a588709ee400	Tim Hortons Johns Creek	Converting former CVS pharmacy to Tim Hortons with drive-thru, bringing Canadian coffee culture to Johns Creek.	Food & Drink	10805 State Bridge Road	Atlanta	GA	30097	(404) 555-0254	info@timhortons.com	https://timhortons.com	2025-06-01 00:00:00	approved	business	free	f	f	\N	\N	2025-08-23 22:54:29.150665	\N	Tim Hortons Franchisee	info@timhortons.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.150665	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.150665	0
4178f392-0abc-43d1-869a-529434876e42	Tim Hortons Alpharetta	Tim Hortons expanding to north Atlanta suburbs with full menu of coffee, breakfast items, and Canadian specialties.	Food & Drink	Alpharetta	Atlanta	GA	30009	(404) 555-0253	info@timhortons.com	https://timhortons.com	2025-03-15 00:00:00	approved	business	free	f	f	\N	\N	2025-08-23 22:54:29.076707	\N	Abid Khutliwala	info@timhortons.com	\N	\N	\N	f	f	0	\N	2025-08-23 22:54:29.076707	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:29.076707	0
49eaf054-2f3d-4a09-a906-4d7b020f426c	Kinoe Ramen	Chain Japanese ramen restaurant in Germantown Starling apartment complex with 11 different ramen bowls featuring authentic broths and fresh noodles.	food-drink	700 2nd Ave S, Nashville, TN 37210	Nashville	TN	37210	(615) 555-0204	germantown@kinoe-ramen.com	https://kinoe-ramen.com	2024-10-22 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:05:46.907	\N	\N	manager@kinoe-ramen.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:05:46.907	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:05:46.945526	0
2a88831e-f7ba-4bce-9d34-4796c321784b	Alebrije	Former food truck now with brick-and-mortar location, serving crispy shrimp empanadas, mole enchiladas, and traditional Mexican tostadas.	food-drink	2516 Nolensville Pike, Nashville, TN 37211	Nashville	TN	37211	(615) 555-0205	hola@alebrije-nashville.com	https://alebrije-nashville.com	2024-09-10 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:05:51.725	\N	\N	owner@alebrije-nashville.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:05:51.725	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:05:51.759973	0
9385e8a9-e7c8-4a10-903b-ec444272b74b	Mama Bird	Hawthorne breakfast and lunch spot specializing in elevated comfort food, house-made pastries, and locally-sourced organic ingredients.	food-drink	2535 SE Hawthorne Blvd, Portland, OR 97214	Portland	OR	97214	(503) 555-0225	hello@mamabirdpdx.com	https://mamabirdpdx.com	2024-09-15 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:35:31.992	\N	\N	chef@mamabirdpdx.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:35:31.992	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:35:32.241349	0
f4c3e6e2-74c2-4d04-b263-540e5917d8a7	Deadstock Coffee Williams	Second location of the popular Portland coffee roaster in North Williams, featuring single-origin beans and innovative brewing methods.	food-drink	408 N Williams Ave, Portland, OR 97227	Portland	OR	97227	(503) 555-0226	williams@deadstockcoffee.com	https://deadstockcoffee.com	2024-11-10 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:35:35.693	\N	\N	owner@deadstockcoffee.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:35:35.693	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:35:35.727453	0
fed7112a-8f91-4cd9-9ba3-6808cf305501	Communion Restaurant + Bar	Contemporary American restaurant in Southeast Portland featuring seasonal Pacific Northwest cuisine and craft cocktails in an intimate setting.	food-drink	1015 SE Stark St, Portland, OR 97214	Portland	OR	97214	(503) 555-0227	reservations@communionpdx.com	https://communionpdx.com	2024-10-30 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:35:39.207	\N	\N	chef@communionpdx.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:35:39.207	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:35:39.242465	0
25a23694-db22-487a-92f1-3797d5ee29fb	Lona	Upscale Mexican restaurant in former Makeready spot downtown, described as the citys best new option for special occasion Mexican dining.	food-drink	1400 4th Ave S, Nashville, TN 37210	Nashville	TN	37210	(615) 555-0206	reservations@lona-nashville.com	https://lona-nashville.com	2024-08-28 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:05:55.589	\N	\N	chef@lona-nashville.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:05:55.589	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:05:55.623739	0
4b7dd9b0-d910-44ca-b5c6-9d1d332b8ef3	Bad Luck Burger Club	The Nations smash burger hotspot with crispy-edged double patties, house-made sauces, and classic American burger combinations.	food-drink	1000 51st Ave N, Nashville, TN 37209	Nashville	TN	37209	(615) 555-0207	info@badluckburgerclub.com	https://badluckburgerclub.com	2024-12-01 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:05:59.511	\N	\N	owner@badluckburgerclub.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:05:59.511	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:05:59.546386	0
27d9fb08-0963-45d5-9bf1-a176d39d506d	Ground Coffee House	Community-focused coffee shop in Mount Tabor neighborhood with house-roasted beans, local pastries, and cozy atmosphere for remote work.	food-drink	4742 SE Hawthorne Blvd, Portland, OR 97215	Portland	OR	97215	(503) 555-0228	hello@groundcoffeehouse.com	https://groundcoffeehouse.com	2024-08-05 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:35:43.487	\N	\N	owner@groundcoffeehouse.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:35:43.487	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:35:43.521802	0
d82f3d62-8bc5-4a29-8d5e-56fccbdf4cf6	Mizu Sushi Bar	Modern sushi bar in Pearl District featuring omakase experiences, fresh Pacific Northwest seafood, and creative rolls with local ingredients.	food-drink	819 NW Park Ave, Portland, OR 97209	Portland	OR	97209	(503) 555-0229	reservations@mizusushibar.com	https://mizusushibar.com	2024-12-01 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:35:45.96	\N	\N	chef@mizusushibar.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:35:45.96	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:35:45.996522	0
030154e8-dcce-48b3-b88e-a62b60fc7d27	Bar Amorina	Cocktail bar in RiNo featuring Italian aperitivo culture with house-made vermouths, classic spritzes, and small plates with mountain views.	food-drink	2501 Larimer St, Denver, CO 80205	Denver	CO	80205	(303) 555-0250	hello@baramorina.com	https://baramorina.com	2024-11-22 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:39:12.527	\N	\N	owner@baramorina.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:39:12.527	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:39:12.563237	0
d6d56a98-66cd-424c-800c-6f09fb8bd4b9	Cerebral Brewing	Innovative craft brewery in Bluebird District featuring hazy IPAs, barrel-aged stouts, and experimental brews with taproom and outdoor patio.	food-drink	1477 Monroe St, Denver, CO 80206	Denver	CO	80206	(303) 555-0251	info@cerebralbrewing.com	https://cerebralbrewing.com	2024-10-05 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:39:16.185	\N	\N	brewmaster@cerebralbrewing.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:39:16.185	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:39:16.220196	0
0d65f15f-953e-4c6b-87a2-cae6b46378d7	HashTAG Downtown	Modern breakfast and brunch restaurant in LoDo serving elevated hash bowls, craft cocktails, and Instagram-worthy dishes with mountain views.	food-drink	1441 18th St, Denver, CO 80202	Denver	CO	80202	(303) 555-0252	info@hashtagdenver.com	https://hashtagdenver.com	2024-12-08 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:39:20.202	\N	\N	chef@hashtagdenver.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:39:20.202	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:39:20.238907	0
3e3f52ee-3696-43f9-8646-919a665611e1	Email Log Test	\N	Tech	789 Log St	LogTest	CA	90210	555-0125	\N	\N	\N	flagged	business	free	f	f	\N	\N	2025-08-27 02:22:27.843	\N	\N	emaillog@test.com	\N	\N	\N	f	f	0	\N	2025-08-27 02:22:27.843	\N	t	New category "Tech" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 02:22:27.878735	0
0f60d37a-7fa2-40ff-9166-a747d20fbdb0	Complete Test Business	A complete test business description	food-drink	123 Complete Test Ave	Atlanta	GA	30309	555-9999	complete@example.com	https://complete-test.com	\N	flagged	business	free	f	f	\N	\N	2025-08-27 03:51:48.219	\N	Complete Test Business	complete@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 03:51:48.219	{"facebook":"","instagram":"","twitter":"","linkedin":""}	t	New category "food-drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 03:51:48.258882	0
4f81a4ac-bfe5-4270-9d29-0a0f32d5e78f	Payment Test Business	Testing payment integration	cleaning-companies	123 Payment St	Bronx	NY	10451	555-0000	payment@test.com	https://payment-test.com	\N	flagged	business	free	f	f	\N	\N	2025-08-27 04:05:57.539	\N	Payment Test	payment@test.com	\N	\N	\N	f	f	0	\N	2025-08-27 04:05:57.539	{"facebook":"","instagram":"","twitter":"","linkedin":""}	t	New category "cleaning-companies" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 04:05:57.573304	0
ff555d7d-6a9f-4158-86b3-b7cc0344958a	TEST LOGS Featured	Testing if logs appear	Food & Drink	123 Test St	Atlanta	GA	30301	555-0005	testlogs@example.com		\N	live	business	tier2	f	f	\N	\N	2025-08-27 04:33:00.572	\N	Test Logs	testlogs@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 04:33:00.572	{}	t	New category "Food & Drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 04:33:00.606113	0
0e21eab5-d0bb-44b5-a309-72e041e59526	Black man clean	Professional cleaning services	cleaning-companies	3589 Banton Ave	Bronx	NY	10469	555-1234	blackmanclean@example.com		\N	featured	business	tier3	t	f	\N	\N	2025-08-27 04:06:30.304	\N	Black man clean	blackmanclean@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 04:07:16.261	{"facebook":"","instagram":"","twitter":"","linkedin":""}	t	New category "cleaning-companies" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 04:06:30.337959	0
b7e9bad9-e5a2-4240-9ab2-5bbf624533d9	Miami Test Business	\N	retail	123 South Beach St	Miami	FL	33101	555-MIAMI	miami@example.com	\N	\N	featured	business	tier3	t	f	\N	\N	2025-08-27 06:17:23.572	\N	\N	miami@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 06:17:40.294	\N	t	New category "retail" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 06:17:23.60657	0
e503dfa1-c56d-4e3f-b37d-f3ca906d9b11	Complete Test Business	\N	healthcare	456 Complete Ave	Denver	CO	80201	555-COMP	complete@example.com	\N	\N	featured	business	tier3	t	f	\N	\N	2025-08-27 07:02:43.348	\N	\N	complete@example.com	\N	\N	\N	f	f	0	\N	2025-08-27 07:02:43.734	\N	t	New category "healthcare" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 07:02:43.38378	0
c9d29d1d-36ba-4a8c-990e-12125f968eee	Big sseller	dasfdsfd	Restaurants	123 Peachtree st	Atlanta 	GA	12345	9876543212	bknemisis@gmail.com		2025-11-15 00:00:00	pending	business	free	f	f	\N	\N	2025-08-27 07:05:22.847	\N	Big sseller	bknemisis@gmail.com	\N	\N	\N	f	f	0	\N	2025-08-27 07:05:35.557	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 07:05:22.880095	0
37f1ad7a-ded6-4834-9c44-edff62415c60	Test Cafe	Test business for new city notification	food-drink	123 Main St	Miami	FL	33101	\N	\N	\N	2024-03-01 00:00:00	flagged	business	free	f	f	\N	\N	2025-08-25 23:44:37.068	\N	\N	test@example.com	\N	\N	\N	f	f	0	\N	2025-08-25 23:44:37.068	\N	t	New category "food-drink" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-25 23:44:37.103375	0
23857161-ca4f-4254-9b2c-69127093cd58	African Dance & Drum Festival	Music and dance workshops, craft market, food vendors, and concerts celebrating African culture at Afrikan Djeli Cultural Institute.	Cultural	Afrikan Djeli Cultural Institute	Atlanta	GA	30309	(404) 555-1044	info@africandancefestival.com	https://africandancefestival.com	2025-07-25 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:31.967424	\N	Afrikan Djeli Cultural Institute	info@africandancefestival.com	2025-07-25 00:00:00	2025-07-27 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.967424	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.967424	0
f3c75d6c-8e1e-4e4f-b08e-8abd50662aae	Wire & Wood Alpharetta Songwriters Festival	FREE festival featuring 30+ performances celebrating songwriting across multiple venues in downtown Alpharetta.	Music	Downtown Alpharetta	Atlanta	GA	30009	(404) 555-1043	info@wireandwood.com	https://wireandwood.com	2025-10-10 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:31.893171	\N	Wire & Wood Festival	info@wireandwood.com	2025-10-10 00:00:00	2025-10-11 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.893171	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.893171	0
098e22ea-b1f1-4d25-96cd-1af73620c086	Sunday in the Park - Tunes from the Tombs	Unique music festival experience at Historic Oakland Cemetery featuring performances among the historic grounds and monuments.	Music	Historic Oakland Cemetery	Atlanta	GA	30312	(404) 555-1042	info@oaklandcemetery.com	https://oaklandcemetery.com	2025-09-28 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:31.820205	\N	Historic Oakland Foundation	info@oaklandcemetery.com	2025-09-28 00:00:00	2025-09-28 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.820205	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.820205	0
3998c87a-0956-40d6-8ad3-0a0392e97af1	Brookhaven Cherry Blossom Festival	Artist market, entertainment, kids' zone, and food vendors celebrating spring in beautiful Blackburn Park setting.	Cultural	Blackburn Park, Brookhaven	Atlanta	GA	30319	(404) 555-1041	info@brookhavencherryblossom.com	https://brookhavencherryblossom.com	2025-03-29 00:00:00	approved	event	free	f	f	\N	\N	2025-08-23 22:54:31.745922	\N	City of Brookhaven	info@brookhavencherryblossom.com	2025-03-29 00:00:00	2025-03-30 00:00:00	\N	f	f	0	\N	2025-08-23 22:54:31.745922	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-23 22:54:31.745922	0
a43219cf-827f-49c5-92ba-c5eed8630ee1	Tantísimo	Pan-Latin American café by Chef Ana Aguilar, offering breakfast/lunch by day, craft cocktails by night with authentic Latin flavors.	food-drink	1301 5th Ave N, Nashville, TN 37208	Nashville	TN	37208	(615) 555-0208	info@tantisimo-nashville.com	https://tantisimo-nashville.com	2024-09-14 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:06:13.306	\N	\N	chef@tantisimo-nashville.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:06:13.306	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:06:13.587281	0
70f0f744-e60d-45e0-bcd3-0aa95c7d6bbf	Nashville Street Taco	12South taco joint with extensive Mexican favorites menu featuring street-style tacos, quesadillas, and traditional Mexican dishes.	food-drink	2608 12th Ave S, Nashville, TN 37204	Nashville	TN	37204	(615) 555-0209	info@nashvillestreettaco.com	https://nashvillestreettaco.com	2024-10-15 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:06:17.875	\N	\N	owner@nashvillestreettaco.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:06:17.875	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:06:17.915008	0
c8ff7b6e-5a88-4aee-a6a1-d4d2cba6ce56	JBJs Nashville	Jon Bon Jovis five-story venue with two rooftop spaces, fusion of rock n roll and country featuring live music and dining.	entertainment	300 Broadway, Nashville, TN 37201	Nashville	TN	37201	(615) 555-0210	info@jbjsnashville.com	https://jbjsnashville.com	2024-11-01 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:06:21.941	\N	\N	management@jbjsnashville.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:06:21.941	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:06:21.978382	0
f101a873-0dfe-492c-8a15-9c28a3c00c91	Tall Tales Rooftop Bar	New rooftop bar at Waymires Guest House in East Nashville with panoramic city views and craft cocktails featuring local spirits.	food-drink	1610 Woodland St, Nashville, TN 37206	Nashville	TN	37206	(615) 555-0211	info@talltalesrooftop.com	https://talltalesrooftop.com	2024-12-10 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:06:26.317	\N	\N	manager@talltalesrooftop.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:06:26.317	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:06:26.355352	0
46ee5905-43ac-4ebc-b346-4eb8f1a7845c	The Modern Dog Company	East Nashville boutique pet store specializing in high-quality pet food, treats, toys, and accessories for discerning pet owners.	retail	1200 Woodland St, Nashville, TN 37206	Nashville	TN	37206	(615) 555-0212	hello@moderndogcompany.com	https://moderndogcompany.com	2024-11-15 00:00:00	approved	business	basic-paid	f	f	\N	\N	2025-08-25 07:06:29.9	\N	\N	owner@moderndogcompany.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:06:29.9	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:06:29.934739	0
96ff3d8b-ebc7-41a1-92af-23df2378007b	Red Farm Austin	NYC Chinese restaurant expands to Austin with creative dim sum, Peking duck, and modern Chinese cuisine in South Lamar district.	food-drink	1000 S Lamar Blvd, Austin, TX 78704	Austin	TX	78704	(512) 555-0230	austin@redfarm.com	https://redfarmaustin.com	2024-11-18 00:00:00	approved	business	featured	t	f	\N	\N	2025-08-25 07:35:57.675	\N	\N	manager@redfarm.com	\N	\N	\N	f	t	0	[]	2025-08-25 07:35:57.675	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views":0,"clicks":0,"follows":0,"weeklyGrowth":0}	2025-08-25 07:35:57.963073	0
947c8eea-3fe7-415c-9771-f2279b6c1b3f	Dallas Test Business	Test fixed organic city detection	Real Estate	789 Test St	Dallas	TX	75201	\N	\N	\N	\N	flagged	business	free	f	f	\N	\N	2025-08-26 05:03:55.398	\N	\N	dallas@example.com	\N	\N	\N	f	f	0	\N	2025-08-26 05:03:55.398	\N	t	New category "Real Estate" submitted for admin review and potential addition to platform	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 05:03:55.4571	0
80254be1-6f18-4f48-8ed9-6ad085dd1c89	My business your fassness	adfadsfsdfsdf	Cleaning Companies	234 river drive	orlando	FL	32802	54567890			2025-09-26 00:00:00	featured	business	tier3	t	f	\N	\N	2025-08-26 05:34:36.257	\N	My business your fassness		\N	\N	\N	f	f	0	\N	2025-08-26 05:43:42.780863	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 05:34:36.291294	0
7b3c9b10-c62b-4f37-ae90-75b1b1fcd1d7	Test Business Miami	Test organic city detection	Food Trucks	123 Main St	Miami	FL	33101	\N	\N	\N	\N	under_review	business	free	f	f	\N	\N	2025-08-26 04:57:34.55	\N	\N	test@example.com	\N	\N	\N	f	f	0	\N	2025-08-26 04:57:34.55	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 04:57:34.590894	0
9fb9b3de-7d92-4a58-bd57-fe32870d6add	Test Orlando Cleaners 2	Another test cleaning service	Cleaning Companies	789 Test Ave	Orlando	FL	32801	555-5678	test2@example.com	\N	2025-10-15 00:00:00	under_review	business	free	f	f	\N	\N	2025-08-26 05:57:43.8	\N	Test Owner 2	owner2@example.com	\N	\N	\N	f	f	0	\N	2025-08-26 05:57:43.8	\N	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-26 05:57:43.838301	0
73d249bf-e489-4906-b8e9-13b79900c4ac	New electrician	dfadsfsd	Holistic Health Clinics	123 test road	Denver 	CO	12345	56765455435	bknemisis@gmail.com		2025-08-30 00:00:00	pending	business	free	f	f	\N	\N	2025-08-27 08:13:55.709	\N	New electrician	bknemisis@gmail.com	\N	\N	\N	f	f	0	\N	2025-08-27 08:16:04.111	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 08:13:55.743301	0
2d21fab4-8ee9-4de0-86f0-e09b777304d3	Clinic 1	adfsadfds	Holistic Health Clinics	13 bed go	Denver 	CO	12345	9876765432	bknemisis@gmail.com		2025-08-29 00:00:00	pending	business	free	f	f	\N	\N	2025-08-27 08:22:50.953	\N	Clinic 1	bknemisis@gmail.com	\N	\N	\N	f	f	0	\N	2025-08-27 08:27:58.608	{"facebook":"","instagram":"","twitter":"","linkedin":""}	f	\N	\N	\N	t	\N	\N	f	\N	{"views": 0, "clicks": 0, "follows": 0, "weeklyGrowth": 0}	2025-08-27 08:22:50.987157	0
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.categories (id, category, subcategory, slug, is_active, is_popular, popular_order, business_count, icon, created_at, updated_at) FROM stdin;
999c9448-6f26-4046-97fa-e70a57dd5298	Events	Conference	conference	t	t	1	0	🏢	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
f1dd6803-8fe4-47cf-a84c-8de070344651	Events	Workshop	workshop	t	f	0	0	🛠️	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
20dc6f1b-7bea-4147-808d-33427ba9d383	Events	Networking	networking	t	t	2	0	🤝	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
24a400d1-0686-4049-ac5e-3008af40dc6c	Events	Trade Show	trade-show	t	f	0	0	🏪	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
16767c13-8d2c-4f80-a558-75db98f4e81d	Events	Festival	festival	t	t	3	0	🎭	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
7e0569bf-f013-4de7-ba3f-4a4454104f6d	Events	Concert	concert	t	t	4	0	🎵	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
31d593bf-ab39-47fb-b05e-9641a638352d	Events	Art Exhibition	art-exhibition	t	f	0	0	🎨	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
aa31b9f7-39a3-4bd7-bd8b-27b0cc5c87db	Events	Sports Event	sports-event	t	f	0	0	⚽	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
a82773ea-0e32-4420-be58-3f950837abf5	Events	Community Event	community-event	t	f	0	0	👥	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
fee1759c-7b37-4959-b7b5-925940534aae	Events	Fundraiser	fundraiser	t	f	0	0	💝	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
6ac628e1-f813-4738-b213-ede10f6a5d85	Events	Product Launch	product-launch	t	f	0	0	🚀	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
20cd961b-13ee-4be6-af37-89cb3347dc27	Events	Awards Ceremony	awards-ceremony	t	f	0	0	🏆	2025-08-20 05:02:42.724842	2025-08-20 05:02:42.724842
5bd49dd4-5f9b-4acf-a012-67153f8e1ef3	Waste management	Waste management	waste-management	t	f	0	0	🏢	2025-08-20 06:49:12.91237	2025-08-20 06:49:12.91237
b429a890-ba41-4119-8947-d926ff441d2b	Automotive	Car Dealership	car-dealership	t	f	0	0	🏢	2025-08-20 07:01:52.408346	2025-08-20 07:01:52.408346
aea228b2-e6aa-4cc4-8097-bb23f88b8ab4	Waste management	Porter Potty	porter-potty	t	f	0	0	🏢	2025-08-20 07:31:05.544961	2025-08-20 07:31:05.544961
e647c377-5c2c-44ff-a0b5-bb74650413c5	Retail & Shopping	Outdoor Gear	outdoor-gear	t	f	0	0	🏢	2025-08-20 07:02:08.584086	2025-08-20 07:02:08.584086
8c7e985a-0e0a-4332-b22c-cddd9a6dc767	Food & Drink	Restaurant	restaurant	t	t	1	0	🍽️	2025-08-20 04:24:31.358456	2025-08-20 04:24:31.358456
255342a5-07fd-49bc-aca7-c891be365b80	Food & Drink	Fast Food	fast-food	t	f	0	0	🍟	2025-08-20 04:24:31.436539	2025-08-20 04:24:31.436539
99963384-fffd-47d9-b0f1-9ef99b20e6cc	Food & Drink	Coffee Shop	coffee-shop	t	f	0	0	☕	2025-08-20 04:24:31.511008	2025-08-20 04:24:31.511008
87760dd2-a610-4918-b53a-9fcd4a1730ea	Food & Drink	Bar	bar	t	f	0	0	🍺	2025-08-20 04:24:31.585683	2025-08-20 04:24:31.585683
67243df1-2a75-4941-a1b3-f1c261681747	Food & Drink	Bakery	bakery	t	f	0	0	🥐	2025-08-20 04:24:31.660514	2025-08-20 04:24:31.660514
2a3a7fbb-01bd-4a29-8e9b-c91ec85a9834	Food & Drink	Food Truck	food-truck	t	f	0	0	🚚	2025-08-20 04:24:31.734985	2025-08-20 04:24:31.734985
c6bcf4b9-b14b-47d0-825a-66fb03dd68d1	Food & Drink	Ice Cream Shop	ice-cream-shop	t	f	0	0	🍦	2025-08-20 04:24:31.809532	2025-08-20 04:24:31.809532
bd3cb6f6-c2aa-418d-8fd2-a62a9d800d6d	Food & Drink	Pizza	pizza	t	f	0	0	🍕	2025-08-20 04:24:31.884112	2025-08-20 04:24:31.884112
c90c3dfd-8efb-48be-8655-7f2cf3a20707	Food & Drink	Brewery	brewery	t	f	0	0	🍻	2025-08-20 04:24:31.958916	2025-08-20 04:24:31.958916
249ab8ff-6985-47d0-89e0-45531a8ba850	Food & Drink	Juice Bar	juice-bar	t	f	0	0	🧃	2025-08-20 04:24:32.033766	2025-08-20 04:24:32.033766
a35bf3ee-ae6c-4b53-99da-1e7c0654a690	Food & Drink	Catering	catering	t	f	0	0	🍴	2025-08-20 04:24:32.108757	2025-08-20 04:24:32.108757
62e6a873-5761-400c-a7fb-d7dd19c7817b	Food & Drink	Food Market	food-market	t	f	0	0	🥕	2025-08-20 04:24:32.183211	2025-08-20 04:24:32.183211
a706a29e-22fd-4e22-9f30-a95dc0c8b8a5	Retail & Shopping	Clothing Store	clothing-store	t	t	2	0	👕	2025-08-20 04:24:32.257614	2025-08-20 04:24:32.257614
7a822f9e-6d83-4227-9efc-819d98639ddc	Retail & Shopping	Grocery Store	grocery-store	t	f	0	0	🛒	2025-08-20 04:24:32.332583	2025-08-20 04:24:32.332583
2bacfa76-c1ff-4b94-8625-bc7b4d830a1f	Retail & Shopping	Electronics	electronics	t	f	0	0	📱	2025-08-20 04:24:32.40737	2025-08-20 04:24:32.40737
6a6f77c4-db88-468b-8f2f-7c5bd785839b	Retail & Shopping	Bookstore	bookstore	t	f	0	0	📚	2025-08-20 04:24:32.481609	2025-08-20 04:24:32.481609
d8996365-1e09-48d5-9187-65011bd534b4	Retail & Shopping	Jewelry	jewelry	t	f	0	0	💍	2025-08-20 04:24:32.555951	2025-08-20 04:24:32.555951
320cb774-5892-4b1b-9e91-c2244b18df65	Retail & Shopping	Furniture	furniture	t	f	0	0	🛋️	2025-08-20 04:24:32.630319	2025-08-20 04:24:32.630319
8d2be6af-8b4b-413f-991c-be0df265f97e	Retail & Shopping	Home Decor	home-decor	t	f	0	0	🏡	2025-08-20 04:24:32.70496	2025-08-20 04:24:32.70496
3f56caed-e446-466f-94d3-b478533597d1	Retail & Shopping	Pharmacy	pharmacy	t	f	0	0	💊	2025-08-20 04:24:32.779202	2025-08-20 04:24:32.779202
626d3fb6-5fa1-46c9-abbb-3e39730c264d	Retail & Shopping	Sporting Goods	sporting-goods	t	f	0	0	⚽	2025-08-20 04:24:32.853458	2025-08-20 04:24:32.853458
e9a9f0aa-186b-4783-a4e0-f14c4a552bc0	Retail & Shopping	Pet Store	pet-store	t	f	0	0	🐕	2025-08-20 04:24:32.927716	2025-08-20 04:24:32.927716
2ce3982f-4219-45f5-8c72-166fa9c77938	Retail & Shopping	Toy Store	toy-store	t	f	0	0	🧸	2025-08-20 04:24:33.007872	2025-08-20 04:24:33.007872
62b7d79b-dd22-4a1e-86a1-694d2964623c	Retail & Shopping	Antiques	antiques	t	f	0	0	🏺	2025-08-20 04:24:33.082215	2025-08-20 04:24:33.082215
f4f3b297-8d64-4716-a509-28b0b3ca5c5e	Retail & Shopping	Art Gallery	art-gallery	t	f	0	0	🎨	2025-08-20 04:24:33.156618	2025-08-20 04:24:33.156618
150a50a7-ca79-42ea-a1a5-382a7bd1cf4a	Retail & Shopping	Flower Shop	flower-shop	t	f	0	0	🌸	2025-08-20 04:24:33.230865	2025-08-20 04:24:33.230865
981f9bd2-a903-4168-90c1-f2d19d6d5b6a	Retail & Shopping	Gift Shop	gift-shop	t	f	0	0	🎁	2025-08-20 04:24:33.305672	2025-08-20 04:24:33.305672
675bb894-6585-44c7-81e3-62988576b1ac	Services	Hair Salon	hair-salon	t	t	3	0	✂️	2025-08-20 04:24:33.380376	2025-08-20 04:24:33.380376
24e212d9-f054-42fa-9381-1b50936e69cf	Services	Nail Salon	nail-salon	t	f	0	0	💅	2025-08-20 04:24:33.454697	2025-08-20 04:24:33.454697
22f1f4b6-896a-4cae-8e61-26186cb4cf5e	Services	Spa	spa	t	f	0	0	🧖‍♀️	2025-08-20 04:24:33.529019	2025-08-20 04:24:33.529019
4fad20e2-aa28-4935-be10-aefed87dd410	Services	Barber Shop	barber-shop	t	f	0	0	💈	2025-08-20 04:24:33.603344	2025-08-20 04:24:33.603344
93ff3e36-8de8-4a59-8e01-be60130e6420	Services	Dry Cleaning	dry-cleaning	t	f	0	0	👔	2025-08-20 04:24:33.677692	2025-08-20 04:24:33.677692
b9d67c46-096b-4861-bfbe-8f3e9b04bd4e	Services	Laundromat	laundromat	t	f	0	0	🧺	2025-08-20 04:24:33.75215	2025-08-20 04:24:33.75215
6ee257bf-ae2b-4b46-be49-e3f643e80077	Services	Repair Shop	repair-shop	t	f	0	0	🔧	2025-08-20 04:24:33.835021	2025-08-20 04:24:33.835021
2bd20083-48e5-4747-bfee-603abfe3c507	Services	Cleaning Service	cleaning-service	t	f	0	0	🧽	2025-08-20 04:24:33.909319	2025-08-20 04:24:33.909319
1a368d8f-c45b-4ec0-a0ea-76dbc175a81c	Services	Photography	photography	t	f	0	0	📸	2025-08-20 04:24:33.983666	2025-08-20 04:24:33.983666
54f563b9-b49b-4fd7-aaab-faac695eb20e	Services	Tailoring	tailoring	t	f	0	0	🪡	2025-08-20 04:24:34.058282	2025-08-20 04:24:34.058282
9748cd7c-3dd3-49d5-8fc3-f4736e6f22bc	Services	Shoe Repair	shoe-repair	t	f	0	0	👞	2025-08-20 04:24:34.132814	2025-08-20 04:24:34.132814
becc8a94-27f1-4960-9ecc-9ab6d34f438f	Services	Locksmith	locksmith	t	f	0	0	🔐	2025-08-20 04:24:34.207282	2025-08-20 04:24:34.207282
703b9f82-b5ea-48ca-b56f-9d1e48cbdfff	Fitness & Wellness	Gym	gym	t	t	4	0	🏋️	2025-08-20 04:24:34.281681	2025-08-20 04:24:34.281681
353c0156-2861-4a10-85ff-cc7834b7fd5f	Fitness & Wellness	Yoga Studio	yoga-studio	t	f	0	0	🧘	2025-08-20 04:24:34.356107	2025-08-20 04:24:34.356107
19b4d157-8886-4b35-8e03-5a905bef6ca2	Fitness & Wellness	Pilates	pilates	t	f	0	0	🤸	2025-08-20 04:24:34.430253	2025-08-20 04:24:34.430253
4ec3ec78-a9d7-4aee-834f-6de5707ae431	Fitness & Wellness	Personal Trainer	personal-trainer	t	f	0	0	💪	2025-08-20 04:24:34.509021	2025-08-20 04:24:34.509021
1102bdc0-35e4-4d38-9a55-882e9e91ae2d	Fitness & Wellness	Massage Therapy	massage-therapy	t	f	0	0	🤲	2025-08-20 04:24:34.583345	2025-08-20 04:24:34.583345
6a7673a5-12b8-42c9-bf68-18b6a528d322	Fitness & Wellness	Martial Arts	martial-arts	t	f	0	0	🥋	2025-08-20 04:24:34.657627	2025-08-20 04:24:34.657627
905ca78a-c9fb-4e1b-a5c4-7ad167f4e181	Fitness & Wellness	Dance Studio	dance-studio	t	f	0	0	💃	2025-08-20 04:24:34.733923	2025-08-20 04:24:34.733923
ba8baede-5f4f-48aa-9031-643fd3787103	Fitness & Wellness	Swimming Pool	swimming-pool	t	f	0	0	🏊	2025-08-20 04:24:34.808799	2025-08-20 04:24:34.808799
ff07fdca-6709-4d37-8f23-bd557bc69b98	Fitness & Wellness	CrossFit	crossfit	t	f	0	0	🏃	2025-08-20 04:24:34.883175	2025-08-20 04:24:34.883175
b39b2ddb-4177-44d1-a316-a7e48956dd2e	Fitness & Wellness	Wellness Center	wellness-center	t	f	0	0	🌿	2025-08-20 04:24:34.957768	2025-08-20 04:24:34.957768
a9601522-6f7b-4590-ac10-8ac373352e61	Entertainment & Recreation	Movie Theater	movie-theater	t	f	0	0	🎬	2025-08-20 04:24:35.032247	2025-08-20 04:24:35.032247
48c362bf-91a7-40c0-b38a-d09756fe06b1	Entertainment & Recreation	Bowling	bowling	t	f	0	0	🎳	2025-08-20 04:24:35.106549	2025-08-20 04:24:35.106549
ff25f274-1bea-4d6a-bdb6-dac7c25434e6	Entertainment & Recreation	Arcade	arcade	t	f	0	0	🕹️	2025-08-20 04:24:35.181075	2025-08-20 04:24:35.181075
bf042df6-a90a-42d0-8a84-044678075809	Entertainment & Recreation	Mini Golf	mini-golf	t	f	0	0	⛳	2025-08-20 04:24:35.255406	2025-08-20 04:24:35.255406
73c85c99-eacb-4489-ab72-d0924e97cbea	Entertainment & Recreation	Escape Room	escape-room	t	f	0	0	🔓	2025-08-20 04:24:35.329583	2025-08-20 04:24:35.329583
804c46ec-0d0d-47b5-926a-9591ebb21606	Entertainment & Recreation	Amusement Park	amusement-park	t	f	0	0	🎢	2025-08-20 04:24:35.40392	2025-08-20 04:24:35.40392
0f62daf3-c1e3-4f37-8d88-13ba22419f29	Entertainment & Recreation	Gaming Cafe	gaming-cafe	t	f	0	0	🎮	2025-08-20 04:24:35.478224	2025-08-20 04:24:35.478224
a985db41-94c9-4ba3-836a-73809b472ef0	Entertainment & Recreation	Music Venue	music-venue	t	f	0	0	🎵	2025-08-20 04:24:35.552521	2025-08-20 04:24:35.552521
7dc6911b-1166-41be-a3b2-97fb271b4c2f	Healthcare & Medical	Doctor	doctor	t	f	0	0	👨‍⚕️	2025-08-20 04:24:35.626754	2025-08-20 04:24:35.626754
81a31dbc-ffa3-4c06-9a6e-51f85b785e88	Healthcare & Medical	Dentist	dentist	t	f	0	0	🦷	2025-08-20 04:24:35.701283	2025-08-20 04:24:35.701283
b36a076c-86c7-432a-a22b-a5c7306abd3c	Healthcare & Medical	Veterinarian	veterinarian	t	f	0	0	🐾	2025-08-20 04:24:35.778538	2025-08-20 04:24:35.778538
05ff781c-6bc2-43d5-9736-82f65c5eb5cf	Healthcare & Medical	Physical Therapy	physical-therapy	t	f	0	0	🏥	2025-08-20 04:24:35.852057	2025-08-20 04:24:35.852057
ac32f7db-33a1-456f-810f-7a89e6c47cbc	Healthcare & Medical	Chiropractor	chiropractor	t	f	0	0	🦴	2025-08-20 04:24:35.926625	2025-08-20 04:24:35.926625
32ba352b-9840-40a2-92a1-d7277b1bae0f	Healthcare & Medical	Optometrist	optometrist	t	f	0	0	👓	2025-08-20 04:24:36.001888	2025-08-20 04:24:36.001888
71b8585c-9bc2-4e59-b50d-fd422569e6a1	Healthcare & Medical	Mental Health	mental-health	t	f	0	0	🧠	2025-08-20 04:24:36.077332	2025-08-20 04:24:36.077332
39185f3b-0a85-480b-922c-4f27b5f6a3e2	Healthcare & Medical	Urgent Care	urgent-care	t	f	0	0	🚑	2025-08-20 04:24:36.150975	2025-08-20 04:24:36.150975
4b6339d0-adcc-49ec-9471-bd8aa0485013	Healthcare & Medical	Medical Clinic	medical-clinic	t	f	0	0	🏨	2025-08-20 04:24:36.225226	2025-08-20 04:24:36.225226
95b18919-10ba-4046-aad3-466464b9dd74	Healthcare & Medical	Specialty Care	specialty-care	t	f	0	0	⚕️	2025-08-20 04:24:36.299653	2025-08-20 04:24:36.299653
033a908f-90cd-4a2a-8016-a468b3135f9f	Professional Services	Law Firm	law-firm	t	f	0	0	⚖️	2025-08-20 04:24:36.373919	2025-08-20 04:24:36.373919
cdd6065a-b0c0-4997-b3a3-4570e63ae2f6	Professional Services	Accounting	accounting	t	f	0	0	📊	2025-08-20 04:24:36.448436	2025-08-20 04:24:36.448436
d5d52ec2-4257-4fd7-a28b-5121a13723c2	Professional Services	Real Estate	real-estate	t	f	0	0	🏠	2025-08-20 04:24:36.522842	2025-08-20 04:24:36.522842
3d6f3e0c-4fb7-40ed-adea-5861780392d1	Professional Services	Insurance	insurance	t	f	0	0	🛡️	2025-08-20 04:24:36.597062	2025-08-20 04:24:36.597062
8068357d-4a4a-4cf6-839d-b1008714a431	Professional Services	Marketing	marketing	t	f	0	0	📢	2025-08-20 04:24:36.671358	2025-08-20 04:24:36.671358
d12c5c79-a1ce-4537-8f38-b1e5d42d6340	Professional Services	Consulting	consulting	t	f	0	0	💼	2025-08-20 04:24:36.745889	2025-08-20 04:24:36.745889
24324497-333e-4247-bb82-ddf93840c9b8	Professional Services	IT Services	it-services	t	f	0	0	💻	2025-08-20 04:24:36.820091	2025-08-20 04:24:36.820091
8dedc2cc-a931-42e2-9c6f-472f00d09c87	Professional Services	Financial Services	financial-services	t	f	0	0	💰	2025-08-20 04:24:36.894506	2025-08-20 04:24:36.894506
90d3e99c-2a27-4e4e-9d4a-23ebaa07d1eb	Professional Services	Architecture	architecture	t	f	0	0	📐	2025-08-20 04:24:36.968861	2025-08-20 04:24:36.968861
2e52ae6f-e2bf-4f1a-974b-5b120f7352a1	Professional Services	Engineering	engineering	t	f	0	0	⚙️	2025-08-20 04:24:37.043145	2025-08-20 04:24:37.043145
7a36699a-cf55-468f-9d6a-4abc8e474e01	Professional Services	Translation	translation	t	f	0	0	🌐	2025-08-20 04:24:37.117458	2025-08-20 04:24:37.117458
8a58eadf-ec4f-4745-87fd-d80f67eea864	Professional Services	Notary	notary	t	f	0	0	📋	2025-08-20 04:24:37.191801	2025-08-20 04:24:37.191801
28d8f408-d4de-4fdf-920c-561d1606cb49	Automotive	Auto Repair	auto-repair	t	f	0	0	🔧	2025-08-20 04:24:37.265012	2025-08-20 04:24:37.265012
d96276b2-78b8-4dad-9d04-09ce6a7885eb	Automotive	Car Wash	car-wash	t	f	0	0	🚿	2025-08-20 04:24:37.339383	2025-08-20 04:24:37.339383
5fba70b5-f655-4da7-8284-c693630ca879	Automotive	Oil Change	oil-change	t	f	0	0	🛢️	2025-08-20 04:24:37.414292	2025-08-20 04:24:37.414292
e525add2-2787-4c49-9453-1e4e526d1a9d	Automotive	Tire Shop	tire-shop	t	f	0	0	🛞	2025-08-20 04:24:37.488502	2025-08-20 04:24:37.488502
772b42dd-13ea-4d98-84c7-b32091d3a385	Automotive	Auto Parts	auto-parts	t	f	0	0	🔩	2025-08-20 04:24:37.562735	2025-08-20 04:24:37.562735
bea3cb3f-1c8e-4703-8743-4f90a0ff286a	Automotive	Car Dealership	car-dealership	t	f	0	0	🚗	2025-08-20 04:24:37.635949	2025-08-20 04:24:37.635949
60b81198-59c2-40a7-bfe4-98850e3246c7	Automotive	Gas Station	gas-station	t	f	0	0	⛽	2025-08-20 04:24:37.710329	2025-08-20 04:24:37.710329
fdec7abd-526e-4a32-baec-424dcea9399a	Automotive	Auto Insurance	auto-insurance	t	f	0	0	🚙	2025-08-20 04:24:37.784654	2025-08-20 04:24:37.784654
884bb551-a4e5-46da-9035-bc5616dece2f	Education & Learning	Tutoring	tutoring	t	f	0	0	📖	2025-08-20 04:24:37.858991	2025-08-20 04:24:37.858991
8f91f666-bb35-4837-987c-2b01f2ea0634	Education & Learning	Music Lessons	music-lessons	t	f	0	0	🎼	2025-08-20 04:24:37.933378	2025-08-20 04:24:37.933378
9264f528-5788-42fe-bdd0-c58f7e591d8d	Education & Learning	Language School	language-school	t	f	0	0	🗣️	2025-08-20 04:24:38.007654	2025-08-20 04:24:38.007654
1e3c4bcb-835b-4a1f-9668-0b408453c575	Education & Learning	Art Classes	art-classes	t	f	0	0	🎨	2025-08-20 04:24:38.08185	2025-08-20 04:24:38.08185
46060d53-6312-436e-9817-0bd9ae920999	Education & Learning	Computer Training	computer-training	t	f	0	0	💻	2025-08-20 04:24:38.156042	2025-08-20 04:24:38.156042
85b8eafa-b13d-47cb-a0c3-f07cb047e9bc	Education & Learning	Driving School	driving-school	t	f	0	0	🚘	2025-08-20 04:24:38.230212	2025-08-20 04:24:38.230212
3b4f84f9-3aaa-4d95-9bb3-721f2efde2dc	Education & Learning	Test Prep	test-prep	t	f	0	0	📝	2025-08-20 04:24:38.304887	2025-08-20 04:24:38.304887
37b7b7c5-536b-4a1d-a78e-c0743d6fdad6	Education & Learning	Workshop	workshop	t	f	0	0	🛠️	2025-08-20 04:24:38.379292	2025-08-20 04:24:38.379292
8c963820-d74d-4bd1-a85f-6268bf00fec1	Home & Garden	Landscaping	landscaping	t	f	0	0	🌳	2025-08-20 04:24:38.453497	2025-08-20 04:24:38.453497
44b8f883-c284-42d0-8d2b-1a6204a8d1f7	Home & Garden	Plumbing	plumbing	t	f	0	0	🚰	2025-08-20 04:24:38.527683	2025-08-20 04:24:38.527683
b9a6a6d4-5d51-4b2b-b4b7-80d831ebea3b	Home & Garden	Electrical	electrical	t	f	0	0	💡	2025-08-20 04:24:38.601947	2025-08-20 04:24:38.601947
64c5d661-7a3e-4355-88ba-fdab2ff186a0	Home & Garden	Painting	painting	t	f	0	0	🎨	2025-08-20 04:24:38.676061	2025-08-20 04:24:38.676061
09fd9040-9586-42ee-b518-a5c7a3823d8b	Home & Garden	Roofing	roofing	t	f	0	0	🏠	2025-08-20 04:24:38.750308	2025-08-20 04:24:38.750308
1402f1fe-3fe5-4fff-8f8d-0422570aaa73	Home & Garden	HVAC	hvac	t	f	0	0	🌡️	2025-08-20 04:24:38.824441	2025-08-20 04:24:38.824441
7888d444-74fa-438e-b62d-5455109d8f18	Home & Garden	Flooring	flooring	t	f	0	0	🪵	2025-08-20 04:24:38.899663	2025-08-20 04:24:38.899663
ebe643c9-4d57-409d-9ede-7b435e5bda88	Home & Garden	Home Security	home-security	t	f	0	0	🔒	2025-08-20 04:24:38.985044	2025-08-20 04:24:38.985044
b99c5e30-5865-403d-a6d9-a41e78427041	Travel & Hospitality	Hotel	hotel	t	f	0	0	🏨	2025-08-20 04:24:39.059257	2025-08-20 04:24:39.059257
f3e088bb-5d83-4701-8115-e4c6f419d304	Travel & Hospitality	Bed & Breakfast	bed-breakfast	t	f	0	0	🛏️	2025-08-20 04:24:39.133787	2025-08-20 04:24:39.133787
7a34c643-70f7-4085-8b0e-12088640e223	Travel & Hospitality	Travel Agency	travel-agency	t	f	0	0	✈️	2025-08-20 04:24:39.206962	2025-08-20 04:24:39.206962
c7e60915-c011-424a-bb9f-71a2e4d2a464	Travel & Hospitality	Tour Guide	tour-guide	t	f	0	0	🗺️	2025-08-20 04:24:39.281423	2025-08-20 04:24:39.281423
224dab81-bfa4-45f0-be95-a5ab4978dd64	Travel & Hospitality	Car Rental	car-rental	t	f	0	0	🚗	2025-08-20 04:24:39.355603	2025-08-20 04:24:39.355603
4633281c-d3c0-44af-8d08-4302140c9157	Travel & Hospitality	Airport Shuttle	airport-shuttle	t	f	0	0	🚐	2025-08-20 04:24:39.429647	2025-08-20 04:24:39.429647
9dd93cdc-d3cb-4285-a5d2-2e58e1a32aff	Travel & Hospitality	Vacation Rental	vacation-rental	t	f	0	0	🏖️	2025-08-20 04:24:39.503749	2025-08-20 04:24:39.503749
546c66bc-22ca-446b-a60a-b14383a78e89	Travel & Hospitality	Cruise	cruise	t	f	0	0	🚢	2025-08-20 04:24:39.577892	2025-08-20 04:24:39.577892
865bb596-fd41-44e1-bb0f-a488cc6ce91f	Travel & Hospitality	RV Park	rv-park	t	f	0	0	🚍	2025-08-20 04:24:39.652032	2025-08-20 04:24:39.652032
\.


--
-- Data for Name: category_stats; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.category_stats (id, category_id, category_name, listing_count, is_manual_mode, last_updated, updated_by) FROM stdin;
0814c02e-9d48-476e-9bcd-8fcad6fb679f	food-drink	Food & Drink	0	f	2025-08-21 23:18:16.614349	system
d8d4accf-6ebb-4358-8d3e-14af4118e064	retail	Retail & Shopping	0	f	2025-08-21 23:18:16.851433	system
fd2aa4ce-19bb-491f-b185-f924a0ac860c	services	Services	0	f	2025-08-21 23:18:17.081883	system
4a7aefc0-d819-46c3-ad83-2199c67d7a36	fitness	Fitness & Wellness	0	f	2025-08-21 23:18:17.307894	system
f6847888-77a3-4be0-a402-01f9ada4f45a	entertainment	Entertainment	0	f	2025-08-21 23:18:17.541435	system
4f939d18-dcea-4c34-a49f-10353b20a76c	automotive	Automotive	0	f	2025-08-21 23:18:17.764995	system
700d6c9d-d6a7-4444-a245-964ae8bee2da	health	Healthcare	0	f	2025-08-21 23:18:17.987195	system
c69b7d60-d30a-441c-9339-de03e7804390	professional	Professional Services	0	f	2025-08-21 23:18:18.208719	system
\.


--
-- Data for Name: cities; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.cities (id, name, state, is_active, is_launched, launch_date, waitlist_count, business_count, added_by, created_at, updated_at, is_popular, popular_order, is_approved, approved_by, approved_at, submission_source, admin_notes, has_custom_seo, seo_generated_at) FROM stdin;
5b815679-8af1-443d-b54d-bb0afd94e748	UltimateTest	CA	f	f	\N	0	0	auto	2025-08-27 02:32:30.826059	2025-08-27 02:32:30.826059	f	0	f	\N	\N	business_listing	Auto-created from business listing: Ultimate Featured Test	f	\N
22452ba1-c268-490e-a3f8-da3a1c3bb145	FinalTest	FL	f	f	\N	0	0	auto	2025-08-27 02:37:09.524989	2025-08-27 02:37:09.524989	f	0	f	\N	\N	business_listing	Auto-created from business listing: Final Verification Test	f	\N
1d457176-c71b-49ae-8207-f266dd1b8882	Atlanta	GA	t	t	\N	0	4	system	2025-08-20 02:56:40.193157	2025-08-20 06:15:34.582	t	1	t	admin	2025-08-20 05:10:42.627618	business_listing	\N	f	\N
60311bb2-15be-4621-861c-d59373359715	Miami	FL	f	f	\N	0	0	auto	2025-08-27 06:17:23.508473	2025-08-27 06:17:23.508473	f	0	f	\N	\N	business_listing	Auto-created from business listing: Miami Test Business	f	\N
b0d63dbb-a8b9-4de7-b00a-703574e86bd4	Seattle	WA	f	f	\N	0	0	auto	2025-08-27 07:02:39.41547	2025-08-27 07:02:39.41547	f	0	f	\N	\N	business_listing	Auto-created from business listing: Security Test Business	f	\N
86454520-dcd9-4942-a5ee-40cfaa56abb4	Atlanta 	GA	f	f	\N	0	0	auto	2025-08-27 07:05:22.802091	2025-08-27 07:05:22.802091	f	0	f	\N	\N	business_listing	Auto-created from business listing: Big sseller	f	\N
44bf4796-b671-4544-8b96-0144fceb3dfc	Denver 	CO	f	f	\N	0	0	auto	2025-08-27 08:13:55.657854	2025-08-27 08:13:55.657854	f	0	f	\N	\N	business_listing	Auto-created from business listing: New electrician	f	\N
0820ccb7-ea9e-499e-8fde-9a72eecb2eb2	Austin	TX	t	t	\N	0	0	admin	2025-08-25 07:53:10.325441	2025-08-25 21:59:06.363	t	4	t	admin	2025-08-25 07:53:10.29	manual	\N	f	\N
926d1431-5ec4-4158-b440-54c6ffbe0186	Cincinnati	OH	t	t	\N	0	0	admin	2025-08-25 07:53:10.770285	2025-08-25 21:59:08.835	t	5	t	admin	2025-08-25 07:53:10.736	manual	\N	f	\N
11a5bba5-6778-4e76-9d24-b7fb9442bfa3	Denver	CO	t	t	\N	0	0	admin	2025-08-25 07:53:11.189264	2025-08-25 21:59:10.64	t	6	t	admin	2025-08-25 07:53:11.156	manual	\N	f	\N
43adb9b0-5c66-4f0f-b25d-d77d9b8f50b2	Nashville	TN	t	t	\N	0	0	admin	2025-08-25 07:53:09.37501	2025-08-25 21:59:12.18	t	2	t	admin	2025-08-25 07:53:09.339	manual	\N	f	\N
f0abdab0-7d6c-4a11-a3a4-8f4bb5f2f0e6	Portland	OR	t	t	\N	0	0	admin	2025-08-25 07:53:09.803644	2025-08-25 21:59:24.625	t	3	t	admin	2025-08-25 07:53:09.766	manual	\N	f	\N
54c25d6a-834c-4c93-80e0-abc52192f7f5	Jamaica	NY	t	t	\N	0	0	admin	2025-08-26 03:17:06.614733	2025-08-26 03:58:05.146	f	0	t	admin	2025-08-26 03:17:06.577	manual	Auto-created from business listings	f	\N
c3b96b66-e860-4b5e-b6d3-0b7b238e065c	Las Vegas	NV	f	f	\N	0	0	auto	2025-08-26 05:05:21.776111	2025-08-26 05:05:21.776111	f	0	f	\N	\N	business_listing	Auto-created from business listing: Las Vegas Test Business	f	\N
bcb93f38-5f28-427d-9654-f4e2d9ca718f	orlando	FL	f	f	\N	0	0	auto	2025-08-26 05:34:36.206222	2025-08-26 05:34:36.206222	f	0	f	\N	\N	business_listing	Auto-created from business listing: My business your fassness	f	\N
7f22f0b9-190e-4a3b-b5bd-7ece9f6b2bc4	Orlando 	FL	f	f	\N	0	0	auto	2025-08-26 05:39:48.948284	2025-08-26 05:39:48.948284	f	0	f	\N	\N	business_listing	Auto-created from business listing: Mega clean	f	\N
6aa282eb-6049-4882-9245-251bda6a0542	Union	NJ	f	f	\N	0	0	auto	2025-08-26 19:54:12.053592	2025-08-26 19:54:12.053592	f	0	f	\N	\N	business_listing	Auto-created from business listing: test	f	\N
cf9dcff7-bbb1-4716-88e5-51dfe7fc9da4	bronx	NY	f	f	\N	0	0	auto	2025-08-26 19:58:59.886963	2025-08-26 19:58:59.886963	f	0	f	\N	\N	business_listing	Auto-created from business listing: My biz	f	\N
bb41e6f7-57a4-4b64-a7ff-79d814f82d2b	Bolder city	CO	f	f	\N	0	0	auto	2025-08-26 20:02:24.897496	2025-08-26 20:02:24.897496	f	0	f	\N	\N	business_listing	Auto-created from business listing: bypass	f	\N
75f793c2-c014-467d-b0b8-1c61e649d0fc	honalulu	HI	f	f	\N	0	0	auto	2025-08-26 20:07:08.872715	2025-08-26 20:07:08.872715	f	0	f	\N	\N	business_listing	Auto-created from business listing: rex	f	\N
715dc5cc-b147-4582-9e84-c2b7db292a1a	Chicago 	IL	f	f	\N	0	0	auto	2025-08-26 20:11:48.282901	2025-08-26 20:11:48.282901	f	0	f	\N	\N	business_listing	Auto-created from business listing: Bekky	f	\N
018bf98b-0f37-41f6-8590-f3ea60907c15	Jasper 	TX	f	f	\N	0	0	auto	2025-08-26 20:15:57.615269	2025-08-26 20:15:57.615269	f	0	f	\N	\N	business_listing	Auto-created from business listing: Slate	f	\N
fccf91a4-3282-4d88-9afa-96b0132e3e75	Pittsburgh 	PA	f	f	\N	0	0	auto	2025-08-26 20:19:04.699268	2025-08-26 20:19:04.699268	f	0	f	\N	\N	business_listing	Auto-created from business listing: High	f	\N
2a5dd6e2-ec9b-4c81-a91c-01a0ae291155	Blink 	AZ	f	f	\N	0	0	auto	2025-08-26 20:22:36.865665	2025-08-26 20:22:36.865665	f	0	f	\N	\N	business_listing	Auto-created from business listing: Tu tike	f	\N
5d5c1d9f-6f7d-488b-99cd-abd8dfaf907d	Leeds 	CT	f	f	\N	0	0	auto	2025-08-26 20:35:48.468215	2025-08-26 20:35:48.468215	f	0	f	\N	\N	business_listing	Auto-created from business listing: Boggy	f	\N
2df4445f-b161-400a-b5dd-d90b7cdffdac	Bronx 	NY	f	f	\N	0	0	auto	2025-08-27 00:02:35.307322	2025-08-27 00:02:35.307322	f	0	f	\N	\N	business_listing	Auto-created from business listing: Building 	f	\N
c2a7e4b5-c659-4d9c-afb7-4ccb1d7b5d7f	TestCity	FL	f	f	\N	0	0	auto	2025-08-27 02:21:03.176355	2025-08-27 02:21:03.176355	f	0	f	\N	\N	business_listing	Auto-created from business listing: Real Test Business	f	\N
f6da48ec-d1c9-4d98-8258-3655381930de	AutoTest	FL	f	f	\N	0	0	auto	2025-08-27 02:22:00.446329	2025-08-27 02:22:00.446329	f	0	f	\N	\N	business_listing	Auto-created from business listing: Final Test Auto	f	\N
69b1752c-aa12-424e-ad4e-f9cf24952644	LogTest	CA	f	f	\N	0	0	auto	2025-08-27 02:22:27.802067	2025-08-27 02:22:27.802067	f	0	f	\N	\N	business_listing	Auto-created from business listing: Email Log Test	f	\N
f590b84e-caf8-4154-bb14-4fd75dee08a8	CompleteTest	TX	f	f	\N	0	0	auto	2025-08-27 02:22:49.844018	2025-08-27 02:22:49.844018	f	0	f	\N	\N	business_listing	Auto-created from business listing: Complete Auto Test	f	\N
96cefe6c-a0dc-4491-aff7-61e842cd5e71	FeaturedCity	NY	f	f	\N	0	0	auto	2025-08-27 02:30:05.538928	2025-08-27 02:30:05.538928	f	0	f	\N	\N	business_listing	Auto-created from business listing: Fresh Featured Test	f	\N
\.


--
-- Data for Name: city_waitlist; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.city_waitlist (id, email, name, city, state, is_active, has_been_notified, notification_sent_at, created_at) FROM stdin;
\.


--
-- Data for Name: duplicate_flags; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.duplicate_flags (id, submission_id, potential_duplicate_id, flag_type, similarity, review_status, reviewed_by, reviewed_at, submitter_action, admin_notes, created_at) FROM stdin;
\.


--
-- Data for Name: email_logs; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.email_logs (id, email_type, recipient_email, recipient_name, subject, status, business_id, sent_at, opened_at, clicked_at, error_message, template_used, created_at) FROM stdin;
7c419c33-889d-4674-8043-2cbd7cf48273	welcome_business	john@atlantabistro.com	John Smith	Welcome to NextUpNearMe - Your Business is Listed!	sent	3c7a0c8c-cc5f-40f8-b2fd-b2476e8c7a9d	\N	\N	\N	\N	welcome_business	2025-08-20 05:21:51.251524
e658aa23-678a-4d9e-b91d-bb911743c7f0	weekly_digest	subscriber@email.com	Jane Doe	New businesses opening this week in Atlanta	opened	\N	\N	\N	\N	\N	weekly_digest	2025-08-20 05:21:51.251524
64a19ef4-c094-4c1b-9ce5-c272574584d3	system	nextupnearme@gmail.com	\N	🏙️ New City Detected: FeaturedCity, NY - NextUpNearMe Admin Alert	sent	\N	2025-08-27 02:30:05.885	\N	\N	\N	system_generated	2025-08-27 02:30:05.918995
210572cc-6922-4283-b1bf-bc15af8a65f1	system	featured@test.com	\N	Your Featured Listing is live on NextUpNearMe!	sent	\N	2025-08-27 02:30:05.995	\N	\N	\N	system_generated	2025-08-27 02:30:06.028109
c4600e23-ab26-419d-8009-9134d2e70d98	system	featured@test.com	\N	Your Featured Business Dashboard Access - Fresh Featured Test	sent	\N	2025-08-27 02:30:06.098	\N	\N	\N	system_generated	2025-08-27 02:30:06.131314
f114d64a-af2c-4e01-aba8-550a7ab0c794	system	admin@nextupnearme.com	\N	New Business Submission: Fresh Featured Test	sent	\N	2025-08-27 02:30:06.197	\N	\N	\N	system_generated	2025-08-27 02:30:06.229468
80194479-948c-4363-a57d-a55bca3badde	system	nextupnearme@gmail.com	\N	🏙️ New City Detected: UltimateTest, CA - NextUpNearMe Admin Alert	sent	\N	2025-08-27 02:32:32.082	\N	\N	\N	system_generated	2025-08-27 02:32:32.135715
e79bf63d-36aa-4042-9d53-a6f5c8262a7e	system	ultimate@test.com	\N	Your business has been added to NextUpNearMe!	sent	\N	2025-08-27 02:32:32.254	\N	\N	\N	system_generated	2025-08-27 02:32:32.288478
c8ecc0ce-ab95-47d0-b211-ee47d7350c38	system	ultimate@test.com	\N	Your listing is under review	sent	\N	2025-08-27 02:32:32.372	\N	\N	\N	system_generated	2025-08-27 02:32:32.406745
2c038493-f8a7-4cc2-841f-49e663eeab21	system	admin@nextupnearme.com	\N	New Business Submission: Ultimate Featured Test	sent	\N	2025-08-27 02:32:32.49	\N	\N	\N	system_generated	2025-08-27 02:32:32.524853
ca3fcf60-3a71-47c1-a747-e942df2efb16	system	ultimate@test.com	\N	Your Featured Business Dashboard Access - Ultimate Featured Test	sent	\N	2025-08-27 02:33:15.127	\N	\N	\N	system_generated	2025-08-27 02:33:15.161208
816eea65-17f2-4003-b8a3-69d6d22a098e	system	nextupnearme@gmail.com	\N	🏙️ New City Detected: FinalTest, FL - NextUpNearMe Admin Alert	sent	\N	2025-08-27 02:37:09.908	\N	\N	\N	system_generated	2025-08-27 02:37:09.942037
bca1be09-0ba4-4440-9446-7ce8af7828e3	system	final@test.com	\N	Your business has been added to NextUpNearMe!	sent	\N	2025-08-27 02:37:10.012	\N	\N	\N	system_generated	2025-08-27 02:37:10.0448
1bd88be6-7bf5-4905-a586-711cc0ae5ab9	system	final@test.com	\N	Your listing is under review	sent	\N	2025-08-27 02:37:10.112	\N	\N	\N	system_generated	2025-08-27 02:37:10.145248
0c8f4dcf-25dc-4502-8183-df01f395e0b0	system	admin@nextupnearme.com	\N	New Business Submission: Final Verification Test	sent	\N	2025-08-27 02:37:10.212	\N	\N	\N	system_generated	2025-08-27 02:37:10.245297
0f645ed2-9d01-4728-a9c9-9c6048bc14e6	system	final@test.com	\N	Your Featured Business Dashboard Access - Final Verification Test	sent	\N	2025-08-27 02:37:33.607	\N	\N	\N	system_generated	2025-08-27 02:37:33.641134
a97a4780-810c-42d3-9e0a-37a6fc60820c	system	bknemisis@gmail.com	\N	Weekly Performance Report - Boggy	sent	\N	2025-08-27 03:13:46.605	\N	\N	\N	system_generated	2025-08-27 03:13:46.645609
71d96fa4-01cd-4971-9a6e-2142146b1723	system	info@atlantaartweek.co	\N	Weekly Performance Report - Atlanta Art Week 2025	sent	\N	2025-08-27 03:13:46.717	\N	\N	\N	system_generated	2025-08-27 03:13:46.749673
40791f39-a215-44c8-b778-ebdc5e30261c	system	info@cargill.com	\N	Weekly Performance Report - Cargill Digital Technology Hub	sent	\N	2025-08-27 03:13:46.82	\N	\N	\N	system_generated	2025-08-27 03:13:46.853125
b01e4a81-d46c-4f9a-acbe-6c199d8aa092	system	info@kimptonshane.com	\N	Weekly Performance Report - Kimpton Shane Hotel	sent	\N	2025-08-27 03:13:46.923	\N	\N	\N	system_generated	2025-08-27 03:13:46.956123
f317eb4e-59f0-4fa8-905e-93d2c7195ddf	system	info@obrushsushi.com	\N	Weekly Performance Report - O by Brush Sushi	sent	\N	2025-08-27 03:13:47.051	\N	\N	\N	system_generated	2025-08-27 03:13:47.090092
2a12b80c-fd7f-4a95-b277-c8e9a04c90e8	system	info@lametroatlanta.com	\N	Weekly Performance Report - La Metro	sent	\N	2025-08-27 03:13:47.178	\N	\N	\N	system_generated	2025-08-27 03:13:47.210654
8cf3c20c-08c9-4c81-a823-723e5b30f44f	system	info@originhotelatlanta.com	\N	Weekly Performance Report - Origin Hotel	sent	\N	2025-08-27 03:13:47.275	\N	\N	\N	system_generated	2025-08-27 03:13:47.3067
ea5d04f9-2e44-4563-aba9-df53338a3ded	system	info@vanleeuwenicecream.com	\N	Weekly Performance Report - Van Leeuwen Ice Cream	sent	\N	2025-08-27 03:13:47.38	\N	\N	\N	system_generated	2025-08-27 03:13:47.413161
8f0de661-664b-4af8-8c35-29f7baa062c4	system	info@brasseriemargot.com	\N	Weekly Performance Report - Brasserie Margot	sent	\N	2025-08-27 03:13:47.484	\N	\N	\N	system_generated	2025-08-27 03:13:47.516825
ccb994bb-d09b-48f1-9513-7a7551cad3d2	system	info@littlesparrowatlanta.com	\N	Weekly Performance Report - Little Sparrow	sent	\N	2025-08-27 03:13:47.592	\N	\N	\N	system_generated	2025-08-27 03:13:47.625178
9f9dc6ab-fcd4-4315-827b-bc862e701e25	system	info@nadairatlanta.com	\N	Weekly Performance Report - Nàdair	sent	\N	2025-08-27 03:13:47.692	\N	\N	\N	system_generated	2025-08-27 03:13:47.725098
da83b093-4cd3-4bc8-8d09-9e9046945b71	system	info@vicesteakbar.com	\N	Weekly Performance Report - Vice Steak Bar	sent	\N	2025-08-27 03:13:47.791	\N	\N	\N	system_generated	2025-08-27 03:13:47.826295
48c4993c-3dbf-4b13-8958-117bf6666b99	system	info@vanleeuwenicecream.com	\N	Weekly Performance Report - Van Leeuwen Ice Cream Ponce City Market	sent	\N	2025-08-27 03:13:47.895	\N	\N	\N	system_generated	2025-08-27 03:13:47.928474
14eda2a4-ffd1-4797-9a34-939599006103	system	info@fitnessconnection.com	\N	Weekly Performance Report - Fitness Connection Stone Mountain	sent	\N	2025-08-27 03:13:47.993	\N	\N	\N	system_generated	2025-08-27 03:13:48.030847
6cb82778-27bc-4ff9-992a-f736b2f3f5d6	system	info@traderjoes.com	\N	Weekly Performance Report - Trader Joe's Halcyon	sent	\N	2025-08-27 03:13:48.097	\N	\N	\N	system_generated	2025-08-27 03:13:48.130047
6af56b9f-63d2-4b14-8f64-471521eb7379	system	info@traderjoes.com	\N	Weekly Performance Report - Trader Joe's Chastain Park	sent	\N	2025-08-27 03:13:48.201	\N	\N	\N	system_generated	2025-08-27 03:13:48.234054
3bc3408b-5bee-4bc1-a005-8b5dc1903a6d	system	info@timhortons.com	\N	Weekly Performance Report - Tim Hortons Newnan	sent	\N	2025-08-27 03:13:48.302	\N	\N	\N	system_generated	2025-08-27 03:13:48.333742
695294da-1148-4b25-9786-a898b3d28526	system	info@timhortons.com	\N	Weekly Performance Report - Tim Hortons Jonesboro	sent	\N	2025-08-27 03:13:48.403	\N	\N	\N	system_generated	2025-08-27 03:13:48.435329
4535a0c2-bfc2-48f5-8dd5-e8e1403e177d	system	info@timhortons.com	\N	Weekly Performance Report - Tim Hortons Fairburn	sent	\N	2025-08-27 03:13:48.507	\N	\N	\N	system_generated	2025-08-27 03:13:48.539224
ee2bebc8-9ee7-47b2-a456-0a4bc6241054	system	info@timhortons.com	\N	Weekly Performance Report - Tim Hortons Midtown	sent	\N	2025-08-27 03:13:48.605	\N	\N	\N	system_generated	2025-08-27 03:13:48.646979
4f7d0398-db95-467f-bef0-7d455661a928	system	info@hipfitatlanta.com	\N	Weekly Performance Report - HIP FIT	sent	\N	2025-08-27 03:13:48.716	\N	\N	\N	system_generated	2025-08-27 03:13:48.74893
29caa589-cb93-4c30-ae4e-3f527cd11263	system	info@thedesignery.com	\N	Weekly Performance Report - The Designery	sent	\N	2025-08-27 03:13:48.813	\N	\N	\N	system_generated	2025-08-27 03:13:48.846166
ebf7b921-2aa7-4726-b249-8e6b6a279e94	system	info@justgot2haveit.com	\N	Weekly Performance Report - Just Got 2 Have It	sent	\N	2025-08-27 03:13:48.913	\N	\N	\N	system_generated	2025-08-27 03:13:48.945848
da31f5cc-7230-4cfb-ac89-57ecb12129a5	system	info@railsclothing.com	\N	Weekly Performance Report - Rails	sent	\N	2025-08-27 03:13:49.018	\N	\N	\N	system_generated	2025-08-27 03:13:49.050766
a120732a-453d-4769-86d4-aec4199f41ce	system	bknemisis@gmail.com	\N	Weekly Performance Report - Boggy	sent	\N	2025-08-27 03:14:27.334	\N	\N	\N	system_generated	2025-08-27 03:14:27.367583
598e48f8-03eb-48b7-9a56-16ccedb10f33	system	info@atlantaartweek.co	\N	Weekly Performance Report - Atlanta Art Week 2025	sent	\N	2025-08-27 03:14:27.442	\N	\N	\N	system_generated	2025-08-27 03:14:27.474914
ff4cfb7d-7451-4cd9-b262-a39fd2fd6e71	system	info@cargill.com	\N	Weekly Performance Report - Cargill Digital Technology Hub	sent	\N	2025-08-27 03:14:27.543	\N	\N	\N	system_generated	2025-08-27 03:14:27.576174
533ae997-44dc-4734-af87-c9bccfec2acd	system	info@kimptonshane.com	\N	Weekly Performance Report - Kimpton Shane Hotel	sent	\N	2025-08-27 03:14:27.643	\N	\N	\N	system_generated	2025-08-27 03:14:27.676021
644251ab-3152-474d-9f15-520f9022f0b3	system	info@obrushsushi.com	\N	Weekly Performance Report - O by Brush Sushi	sent	\N	2025-08-27 03:14:27.743	\N	\N	\N	system_generated	2025-08-27 03:14:27.7759
8baaaf1b-5ad3-4550-b61e-8c6bbf680e35	system	info@lametroatlanta.com	\N	Weekly Performance Report - La Metro	sent	\N	2025-08-27 03:14:27.846	\N	\N	\N	system_generated	2025-08-27 03:14:27.879092
8350c04b-abda-4b3f-9be9-f05f236596af	system	info@originhotelatlanta.com	\N	Weekly Performance Report - Origin Hotel	sent	\N	2025-08-27 03:14:27.945	\N	\N	\N	system_generated	2025-08-27 03:14:27.977936
1bb0dc62-0049-406e-9143-4bd38ea5a789	system	info@vanleeuwenicecream.com	\N	Weekly Performance Report - Van Leeuwen Ice Cream	sent	\N	2025-08-27 03:14:28.043	\N	\N	\N	system_generated	2025-08-27 03:14:28.07647
7bdce35f-0bbc-4231-bb94-0e50f8c12359	system	info@brasseriemargot.com	\N	Weekly Performance Report - Brasserie Margot	sent	\N	2025-08-27 03:14:28.144	\N	\N	\N	system_generated	2025-08-27 03:14:28.177711
b43d71fd-77b0-4f58-a70b-9e7bcce61d60	system	info@littlesparrowatlanta.com	\N	Weekly Performance Report - Little Sparrow	sent	\N	2025-08-27 03:14:28.246	\N	\N	\N	system_generated	2025-08-27 03:14:28.278999
5e60f51b-a032-4bcc-a3bf-0023f8f8abe0	system	info@nadairatlanta.com	\N	Weekly Performance Report - Nàdair	sent	\N	2025-08-27 03:14:28.345	\N	\N	\N	system_generated	2025-08-27 03:14:28.377937
5026781d-9eeb-4a50-8f05-1caf1048208a	system	info@vicesteakbar.com	\N	Weekly Performance Report - Vice Steak Bar	sent	\N	2025-08-27 03:14:28.443	\N	\N	\N	system_generated	2025-08-27 03:14:28.476454
dbcb941a-d779-41e4-b17f-3cd9ef066acf	system	info@vanleeuwenicecream.com	\N	Weekly Performance Report - Van Leeuwen Ice Cream Ponce City Market	sent	\N	2025-08-27 03:14:28.542	\N	\N	\N	system_generated	2025-08-27 03:14:28.574789
8f62c8dd-1aee-429c-a05f-e444184a0911	system	info@fitnessconnection.com	\N	Weekly Performance Report - Fitness Connection Stone Mountain	sent	\N	2025-08-27 03:14:28.641	\N	\N	\N	system_generated	2025-08-27 03:14:28.674328
e4f2b215-6360-4bfe-b23f-4f63a87523e1	system	info@traderjoes.com	\N	Weekly Performance Report - Trader Joe's Halcyon	sent	\N	2025-08-27 03:14:28.74	\N	\N	\N	system_generated	2025-08-27 03:14:28.773433
09983af3-7016-482a-b81e-ef44cf182dd6	system	info@traderjoes.com	\N	Weekly Performance Report - Trader Joe's Chastain Park	sent	\N	2025-08-27 03:14:28.838	\N	\N	\N	system_generated	2025-08-27 03:14:28.870197
f336d3e4-33ac-4115-b543-d1b72d5c67f3	system	info@timhortons.com	\N	Weekly Performance Report - Tim Hortons Newnan	sent	\N	2025-08-27 03:14:28.936	\N	\N	\N	system_generated	2025-08-27 03:14:28.968763
5c6a8f0e-3e41-4873-b6e1-dfaedd66e98c	system	info@timhortons.com	\N	Weekly Performance Report - Tim Hortons Jonesboro	sent	\N	2025-08-27 03:14:29.035	\N	\N	\N	system_generated	2025-08-27 03:14:29.067863
82f63910-f645-4c8c-a81a-cf2ecd44689d	system	info@timhortons.com	\N	Weekly Performance Report - Tim Hortons Fairburn	sent	\N	2025-08-27 03:14:29.133	\N	\N	\N	system_generated	2025-08-27 03:14:29.166508
ada3d922-4f0c-45ec-8bda-c4ffb3bee541	system	info@timhortons.com	\N	Weekly Performance Report - Tim Hortons Midtown	sent	\N	2025-08-27 03:14:29.232	\N	\N	\N	system_generated	2025-08-27 03:14:29.265441
e39512df-f71f-460a-ae59-e383c8793021	system	info@hipfitatlanta.com	\N	Weekly Performance Report - HIP FIT	sent	\N	2025-08-27 03:14:29.331	\N	\N	\N	system_generated	2025-08-27 03:14:29.364171
8b6dc418-aa27-42b9-bfbd-9fef6eca78e7	system	info@thedesignery.com	\N	Weekly Performance Report - The Designery	sent	\N	2025-08-27 03:14:29.431	\N	\N	\N	system_generated	2025-08-27 03:14:29.463735
d911f892-6be7-49a8-9a6f-82d8ef748e73	system	info@justgot2haveit.com	\N	Weekly Performance Report - Just Got 2 Have It	sent	\N	2025-08-27 03:14:29.532	\N	\N	\N	system_generated	2025-08-27 03:14:29.564452
ca505374-70e3-4fac-a3ee-1578068b1302	system	info@railsclothing.com	\N	Weekly Performance Report - Rails	sent	\N	2025-08-27 03:14:29.629	\N	\N	\N	system_generated	2025-08-27 03:14:29.662051
71ddda6c-b39f-456a-aa4b-ea9da9b36ba9	system	info@sucreatlanta.com	\N	Weekly Performance Report - Sucré	sent	\N	2025-08-27 03:14:37.23	\N	\N	\N	system_generated	2025-08-27 03:14:37.263329
58bba477-5c3c-44b6-abbf-81a81f1c82b8	system	info@boqueriaatlanta.com	\N	Weekly Performance Report - Boqueria	sent	\N	2025-08-27 03:14:45.129	\N	\N	\N	system_generated	2025-08-27 03:14:45.162808
190d7eb1-5c51-47ed-bcce-bd55ec28a7ea	system	info@rrealtacos.com	\N	Weekly Performance Report - RReal Tacos	sent	\N	2025-08-27 03:14:53.328	\N	\N	\N	system_generated	2025-08-27 03:14:53.360826
0851f49b-97d6-4d5f-908d-ecc4787ce5b1	system	info@boodlefight.com	\N	Weekly Performance Report - Boodle Fight	sent	\N	2025-08-27 03:15:01.827	\N	\N	\N	system_generated	2025-08-27 03:15:01.858908
9b21f8c2-8496-48b9-a7b3-2d08aee323d5	system	info@skolbrewing.com	\N	Weekly Performance Report - SKOL Brewing	sent	\N	2025-08-27 03:15:10.628	\N	\N	\N	system_generated	2025-08-27 03:15:10.6607
05744179-d250-432e-b2c8-acca7caa72b6	system	info@heapsatlanta.com	\N	Weekly Performance Report - Heaps	sent	\N	2025-08-27 03:15:19.728	\N	\N	\N	system_generated	2025-08-27 03:15:19.761524
736eb644-6bfe-495f-a99e-7f9e52b2371e	system	info@kitchenkocktails.com	\N	Weekly Performance Report - Kitchen & Kocktails	sent	\N	2025-08-27 03:15:29.128	\N	\N	\N	system_generated	2025-08-27 03:15:29.160809
301d6d7c-dca3-4363-85f3-2f90010e385b	system	info@jerkscaribbean.com	\N	Weekly Performance Report - Jerks Caribbean Grill	sent	\N	2025-08-27 03:15:38.827	\N	\N	\N	system_generated	2025-08-27 03:15:38.859873
9b284fbc-57a1-404b-80ce-2a40faf7180b	system	info@genesbbqatlanta.com	\N	Weekly Performance Report - Gene's BBQ	sent	\N	2025-08-27 03:15:48.826	\N	\N	\N	system_generated	2025-08-27 03:15:48.85898
8ab22baf-fdde-43b8-9388-eaed689acb54	system	info@ensoizakaya.com	\N	Weekly Performance Report - Enso Izakaya	sent	\N	2025-08-27 03:15:59.125	\N	\N	\N	system_generated	2025-08-27 03:15:59.38974
5ec7c94f-d0f7-46eb-864a-9fefaeb29d47	system	info@market166atlanta.com	\N	Weekly Performance Report - Market 166	sent	\N	2025-08-27 03:16:09.954	\N	\N	\N	system_generated	2025-08-27 03:16:10.206443
51a0d2ec-f1b3-423b-943b-ee0794188a3a	system	info@hotelgranada.com	\N	Weekly Performance Report - Hotel Granada	sent	\N	2025-08-27 03:16:21.071	\N	\N	\N	system_generated	2025-08-27 03:16:21.337963
\.


--
-- Data for Name: email_settings; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.email_settings (id, contact_email, advertising_email, support_email, business_inquiries_email, from_email, from_name, created_at, updated_at, inbound_email) FROM stdin;
88d404f3-d131-448a-9a07-1ed8ab7eff6b	contact@nextupnearme.com	advertising@nextupnearme.com	support@nextupnearme.com	business@nextupnearme.com	support@nextupnearme.com	NextUpNearMe	2025-08-22 15:15:45.676722	2025-08-22 17:13:22.221	support@nextupnearme.com
\.


--
-- Data for Name: email_templates; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.email_templates (id, template_key, template_name, subject, html_content, text_content, variables, category, is_active, last_used_at, usage_count, created_at, updated_at, created_by) FROM stdin;
a3eb1657-b10b-4cae-8a33-3be0f2ba586a	welcome_business	Welcome New Business	Welcome to NextUpNearMe - Your Business is Listed!	<h1>Welcome {{businessName}}!</h1><p>Your business listing has been approved and is now live on NextUpNearMe.</p><p>View your listing: <a href="{{businessUrl}}">{{businessName}}</a></p>	Welcome {{businessName}}! Your business listing has been approved and is now live on NextUpNearMe. View your listing at: {{businessUrl}}	["businessName", "businessUrl"]	business	t	\N	0	2025-08-20 05:21:41.648237	2025-08-20 05:21:41.648237	admin
69b53501-d1a9-4b1a-8022-761c5a316cec	weekly_digest	Weekly Business Digest	New businesses opening this week in {{cityName}}	<h2>What's Opening This Week in {{cityName}}</h2><p>{{businessCount}} new businesses are opening near you.</p>{{businessList}}	What's Opening This Week in {{cityName}} - {{businessCount}} new businesses are opening near you.	["cityName", "businessCount", "businessList"]	marketing	t	\N	0	2025-08-20 05:21:41.648237	2025-08-20 05:21:41.648237	admin
\.


--
-- Data for Name: featured_alerts; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.featured_alerts (id, email, category, business_id, is_active, notification_sent, upgrade_window_expires, created_at) FROM stdin;
\.


--
-- Data for Name: inbound_emails; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.inbound_emails (id, message_id, from_email, from_name, to_email, subject, text_content, html_content, attachments, is_read, is_replied, priority, tags, received_at, read_at, replied_at) FROM stdin;
fc201c66-f600-4064-aeaf-e3f34c69ade0	test-msg-001	john.doe@example.com	john.doe@example.com	contact@nextupnearme.com	Test Inquiry About Business Listing	Hi there,\n\nI am interested in listing my new coffee shop on NextUpNearMe. Could you please provide more information about your premium listing options?\n\nThanks!\nJohn Doe\nowner@coffeeshop.com	<p>Hi there,</p><p>I am interested in listing my new coffee shop on NextUpNearMe. Could you please provide more information about your premium listing options?</p><p>Thanks!<br>John Doe<br>owner@coffeeshop.com</p>	{}	f	f	normal	{}	2025-08-22 15:42:19.775163	\N	\N
cb9df177-d66b-4fd1-a4df-1dd04d388b6a	business-inquiry-002	sarah.marketing@businesspartner.com	Sarah Johnson	contact@nextupnearme.com	Partnership Opportunity - Featured Listings	Hello NextUpNearMe Team,\n\nI represent several high-end restaurants in Atlanta looking for premium advertising placement. We are interested in your Featured tier listings and would like to discuss bulk pricing for 5+ businesses.\n\nPlease contact me at your earliest convenience.\n\nBest regards,\nSarah Johnson\nMarketing Director		{}	f	f	normal	{}	2025-08-22 15:42:32.042875	\N	\N
6c66f2bd-dd78-4bbe-af35-fce366a63f90	support-ticket-003	tech.support@usercompany.com	Mike Chen	contact@nextupnearme.com	Bug Report: Search function not working	Hi Support Team,\n\nI am experiencing issues with the search function on your website. When I search for restaurants in Atlanta, the page loads but shows no results even though I know there are listings.\n\nCould you please look into this?\n\nThanks,\nMike Chen		{}	f	f	normal	{}	2025-08-22 15:42:35.014775	\N	\N
af122bea-b24b-4505-9aa5-f70eec092f2d	chamber-welcome-004	atlanta.chamber@business.org	Atlanta Chamber of Commerce	contact@nextupnearme.com	Welcome to the Atlanta Business Network	Dear NextUpNearMe Team,\n\nWe would like to welcome you to the Atlanta business community! As the premier local discovery platform, we believe there are great partnership opportunities ahead.\n\nWe host monthly networking events and would love to feature NextUpNearMe as a sponsor. Please let us know if you are interested in discussing this further.\n\nBest regards,\nAtlanta Chamber of Commerce\ninfo@atlantachamber.org	<p>Dear NextUpNearMe Team,</p><p>We would like to welcome you to the Atlanta business community! As the premier local discovery platform, we believe there are great partnership opportunities ahead.</p><p>We host monthly networking events and would love to feature NextUpNearMe as a sponsor. Please let us know if you are interested in discussing this further.</p><p>Best regards,<br>Atlanta Chamber of Commerce<br>info@atlantachamber.org</p>	{}	f	f	normal	{}	2025-08-22 17:01:28.412611	\N	\N
6a094109-2187-4ac2-8f63-94a03da1d613	media-interview-005	media@atlantajournal.com	Atlanta Journal Reporter	contact@nextupnearme.com	Media Interview Request - Local Business Platform	Hello,\n\nI am a reporter with the Atlanta Journal covering local technology and business innovation. I would like to schedule an interview about NextUpNearMe and its impact on the Atlanta business community.\n\nWould you be available for a brief phone interview this week? I am particularly interested in your approach to featuring new and upcoming businesses.\n\nThank you for your time.\n\nBest,\nSarah Williams\nBusiness Technology Reporter\nAtlanta Journal\n(404) 555-0123		{}	t	t	normal	{}	2025-08-22 17:01:31.73235	2025-08-22 17:02:29.179	2025-08-22 17:02:34.505
c5a4ab62-ef16-49df-978f-5628d68a1838	msg_1755882985899	test@example.com	test@example.com	contact@nextupnearme.com	Test Email from User	This is a test email to check the webhook		{}	t	f	normal	{}	2025-08-22 17:16:26.176679	2025-08-22 17:21:16.974	\N
896b996b-ed2b-48c5-8ef5-83678a390e4e	contact_form_1755883388653	realtest@example.com	Real Test User	contact@nextupnearme.com	Another Inbox Test	Testing if this will show up in the admin inbox after the fix.		{}	f	f	normal	{contact-form}	2025-08-22 17:23:09.027953	\N	\N
45a23727-85ac-4ee4-8981-c7b172e01423	contact_form_1755886610158	Findextry@gmail.com	Sheldon Grant	contact@nextupnearme.com	[FEEDBACK] Testing 123456789	Inquiry Type: feedback\n\ndfasdfsdfasdfsdfsdfsdfsdfsddsfasdfdsfdfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff		{}	t	t	normal	{contact-form,feedback}	2025-08-22 18:16:52.769898	2025-08-22 18:19:02.934	2025-08-22 18:19:06.504
9101d360-959e-44f1-b4c8-d9af92f3e070	contact_form_1755883524534	bknemisis@gmail.com	Sheldon Grant	contact@nextupnearme.com	This is ok	this		{}	t	t	normal	{contact-form}	2025-08-22 17:25:27.088341	2025-08-22 17:26:04.075	2025-08-22 17:28:37.795
517021dc-6ab3-4f67-82c8-b1b8aa97ee1a	msg_1755883821328	test@external.com	test@external.com	contact@nextupnearme.com	External Test	Testing external webhook		{}	f	f	normal	{}	2025-08-22 17:30:23.893837	\N	\N
9a675ae5-d364-487a-90a0-6c0b836e0d60	contact_form_1755978608728	testuser@example.com	Test User	contact@nextupnearme.com	[GENERAL] Email System Test	Inquiry Type: general\n\nTesting contact form with restored email system		{}	f	f	normal	{contact-form,general}	2025-08-23 19:50:08.76281	\N	\N
\.


--
-- Data for Name: monthly_digests; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.monthly_digests (id, email, city, is_active, created_at, name, last_sent) FROM stdin;
c43cfcc6-ea1d-4d9e-b2a3-7fe186125e87	test@example.com	General	t	2025-08-20 06:38:53.264248	Subscriber	\N
a494fc7d-04d4-49d9-89b5-294e2c755b0e	newtest@example.com	General	t	2025-08-20 06:57:43.023949	Subscriber	\N
c3e7aa26-c157-4597-8ef2-478dec25f3ac	test@example.com	Atlanta GA	t	2025-08-21 09:43:53.398429	Test User	\N
6d3fe5fc-f85a-45d2-bad5-5b6d05e119e8	findextry@gmail.com	New York, NY	t	2025-08-23 20:08:48.320936	Mark 	\N
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.notifications (id, business_id, email, is_active, created_at, name) FROM stdin;
\.


--
-- Data for Name: payment_intents; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.payment_intents (id, business_id, amount, status, tier, created, description, metadata) FROM stdin;
pi_new_cleaning_or_1756189185.631588	d753acb3-9272-4eba-92d8-7dd25c0efa9a	999	succeeded	tier2	1756188934	Enhanced listing upgrade for New Cleaning Company Or	{"businessId": "d753acb3-9272-4eba-92d8-7dd25c0efa9a", "tier": "tier2", "source": "stripe_payment", "retroactive": true}
pi_test_1234567890	0e21eab5-d0bb-44b5-a309-72e041e59526	2999	succeeded	tier3	1756267636	Featured listing upgrade for Black man clean	{"businessId":"0e21eab5-d0bb-44b5-a309-72e041e59526","tier":"tier3","source":"stripe_webhook","sessionId":"cs_test_black_man"}
pi_real_123	89b7cca0-e2ed-47ba-ad8b-80deef50e8a3	999	succeeded	tier2	1756270491	Enhanced listing upgrade for Test Featured Limit	{"businessId":"89b7cca0-e2ed-47ba-ad8b-80deef50e8a3","tier":"tier2","source":"stripe_webhook","sessionId":"cs_test_sync_real"}
\.


--
-- Data for Name: platform_stats; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.platform_stats (id, total_listings, total_cities, featured_businesses, recently_opened, pending_approvals, active_business_users, is_manual_mode, last_updated, updated_by, monthly_subscribers, monthly_active_users, cities_covered, business_listings, monthly_page_views, total_listings_is_manual, total_cities_is_manual, monthly_subscribers_is_manual, featured_businesses_is_manual, recently_opened_is_manual, active_business_users_is_manual) FROM stdin;
52b62af6-7d8f-47a7-8815-33af6eb8eaf4	5	2	2	3	0	0	f	2025-08-24 05:52:10.236786	admin	3	150	2	5	3750	f	f	f	f	f	f
\.


--
-- Data for Name: pricing_config; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.pricing_config (id, tier, name, price, description, features, is_active, created_at, updated_at) FROM stdin;
56bbf81c-c765-4be4-9973-cc4fc95a702c	tier3	Featured	2999	Featured listing with top placement and advanced dashboard	["All Enhanced features","Advanced dashboard","5 photos total","Homepage spotlight","Featured placement"]	t	2025-08-22 11:19:16.434697	2025-08-22 11:19:16.434697
273a2e2a-0b3c-4b85-b99e-88c089f1e15d	tier2	Enhanced	999	Enhanced listing with premium features	["Custom description","Contact info display","Social media links","Weekly stats email","Priority support"]	t	2025-08-22 11:19:14.523338	2025-08-24 06:20:25.229
\.


--
-- Data for Name: static_content; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.static_content (id, section, key, value, display_order, is_active, updated_by, created_at, updated_at) FROM stdin;
24fb4d70-ad88-4c38-b37b-55bdb82a671c	newsletter	title	Sign up to receive our monthly digest	1	t	admin	2025-08-22 23:10:19.599666	2025-08-22 23:10:19.599666
0688165f-cf5a-4619-b979-20134669dd8e	company	name	NextUpNearMe	1	t	admin	2025-08-22 23:10:18.480824	2025-08-22 23:10:18.480824
4fe89f64-1777-4243-b9cc-389ef506aa68	company	address_line_1	123 Discovery Lane	2	t	admin	2025-08-22 23:10:18.561278	2025-08-22 23:10:18.561278
3b9f8925-d7f0-4e87-9034-01137dc854ef	company	address_line_2	Innovation City, IC 12345	3	t	admin	2025-08-22 23:10:18.635287	2025-08-22 23:10:18.635287
0bdfd803-dbd7-4c41-a33b-943d77d5c71a	company	phone	(555) 123-4567	4	t	admin	2025-08-22 23:10:18.709086	2025-08-22 23:10:18.709086
36548c2e-98c6-4287-953c-e33d114f5ee7	company	email	hello@nextupnearme.com	5	t	admin	2025-08-22 23:10:18.783324	2025-08-22 23:10:18.783324
1f284af3-56f5-426a-b775-1c8e8a631e97	company	website	www.nextupnearme.com	6	t	admin	2025-08-22 23:10:18.857628	2025-08-22 23:10:18.857628
b0f32ce0-5f0a-44b0-ac21-22a62513638b	social	facebook_url	https://www.facebook.com/nextupnearme	1	t	admin	2025-08-22 23:10:18.930635	2025-08-22 23:10:18.930635
9d6a300f-0eef-44fb-bf47-e3479d0776da	social	instagram_url	https://www.instagram.com/nextupnearme	2	t	admin	2025-08-22 23:10:19.005806	2025-08-22 23:10:19.005806
b7056ff0-b750-4ad0-8e78-6421603c21c4	social	youtube_url	https://www.youtube.com/@nextupnearme	3	t	admin	2025-08-22 23:10:19.080432	2025-08-22 23:10:19.080432
ab9f70ab-3663-49c8-9880-526e924b0ccb	social	twitter_url	https://www.twitter.com/nextupnearme	4	t	admin	2025-08-22 23:10:19.15514	2025-08-22 23:10:19.15514
5354b239-5543-4d96-b023-d79008cf04fa	social	linkedin_url	https://www.linkedin.com/company/nextupnearme	5	t	admin	2025-08-22 23:10:19.228997	2025-08-22 23:10:19.228997
5bf2de07-d5de-45c4-922a-7121bac5093a	legal	privacy_policy_url	/privacy-policy	1	t	admin	2025-08-22 23:10:19.303178	2025-08-22 23:10:19.303178
5d0cd1da-9a49-4cb3-a37a-7757f7d5bbd9	legal	terms_of_service_url	/terms-of-service	2	t	admin	2025-08-22 23:10:19.37706	2025-08-22 23:10:19.37706
d193467e-e47f-4365-8c1a-17a940f71e59	legal	cookie_policy_url	/cookie-policy	3	t	admin	2025-08-22 23:10:19.451146	2025-08-22 23:10:19.451146
4261c72f-f3a9-4fc9-85ec-3ea13b4e6000	legal	contact_us_url	/contact	4	t	admin	2025-08-22 23:10:19.525822	2025-08-22 23:10:19.525822
fe59b230-9c6d-450b-80b3-62366429cf01	newsletter	subtitle	Get the latest updates on new businesses and events in your area	2	t	admin	2025-08-22 23:10:19.673437	2025-08-22 23:10:19.673437
5aa4880e-f9d3-4695-ad40-08608f03ffbc	newsletter	button_text	Subscribe	3	t	admin	2025-08-22 23:10:19.747369	2025-08-22 23:10:19.747369
ddf58e7e-464c-4d7c-88da-592628a8994b	newsletter	placeholder_text	Enter your email address	4	t	admin	2025-08-22 23:10:19.820503	2025-08-22 23:10:19.820503
ad127a98-92a5-491c-a805-e3b62852276c	about	tagline	Discover what's next in your neighborhood	1	t	admin	2025-08-22 23:10:19.894435	2025-08-22 23:10:19.894435
b308c617-b98c-4207-8687-02d8efb67e35	about	description	NextUpNearMe helps you discover new businesses and events coming soon to your area. Be the first to know about the next big thing in your city.	2	t	admin	2025-08-22 23:10:19.971194	2025-08-22 23:10:19.971194
fe21d45f-c9fb-420d-a131-93327588fd03	support	help_center_url	/help	1	t	admin	2025-08-22 23:10:20.045193	2025-08-22 23:10:20.045193
6ffb03b1-1476-4e35-905a-ccbd2900dd61	support	contact_email	support@nextupnearme.com	2	t	admin	2025-08-22 23:10:20.119226	2025-08-22 23:10:20.119226
c8245acd-7c60-4f8c-80e2-1440c344f07e	support	business_support_email	business@nextupnearme.com	3	t	admin	2025-08-22 23:10:20.193099	2025-08-22 23:10:20.193099
\.


--
-- Data for Name: status_transitions; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.status_transitions (id, business_id, from_status, to_status, reason, triggered_by, automated_at, created_at) FROM stdin;
\.


--
-- Data for Name: submission_rate_limit; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.submission_rate_limit (id, identifier, identifier_type, submission_count, last_submission, reset_at, is_blocked, blocked_until) FROM stdin;
05678ab4-f3f7-490a-b6eb-012107e56c5d	10.83.4.40	ip	1	2025-08-19 05:35:43.481302	2025-08-20 05:35:42.73	f	\N
b2fb00bb-ea6b-4a43-8df1-8513f8a62b4f	127.0.0.1	ip	4	2025-08-19 05:39:12.4	2025-08-20 05:38:02.791	t	2025-08-20 05:39:12.4
\.


--
-- Data for Name: testimonials; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.testimonials (id, name, email, business_name, city, story, rating, user_type, status, can_contact, is_displayed, display_order, submitted_at, approved_at, approved_by, business_id) FROM stdin;
30dfc539-ab15-48c4-b5bf-feb1854041bb	Test Customer	customer@example.com	Great Local Business	Portland	Testing testimonial submission with email notifications - this platform helped me discover a great new restaurant before it opened!	5	customer	pending	f	f	\N	2025-08-23 19:49:25.581629	\N	\N	\N
376e0dea-53bb-4a1e-9b0b-d066830f10dc	Test User	test@example.com	Test Business	Test City	"This is a test testimonial that should start as pending."	5	customer	pending	t	f	\N	2025-08-21 19:46:27.460972	\N	\N	\N
586ea735-c99a-4b55-a8f6-e46b95aa6996	Test User	test@example.com	\N	Atlanta	"Test testimonial for email verification"	5	customer	pending	f	f	\N	2025-08-22 05:54:47.24028	\N	\N	\N
b60708e2-79c0-4efa-99e3-c37ab6c7b00a	Mike D.	mike.d@example.com	Green Valley Fitness	Portland, OR	NextUpNearMe helped me find this new gym that was opening in my neighborhood. I signed up for a founding member discount and saved $200 on my annual membership. The facilities are brand new and the community is amazing. I never would have known about it without this platform!	5	customer	approved	t	t	3	2025-08-21 17:21:25.788291	\N	\N	\N
ba2aea3d-ff08-4171-8eb3-0a071383f9e0	Maria Rodriguez	maria@artisanpizza.com	Artisan Pizza Co.	Austin, TX	NextUpNearMe brought us 80% of our opening week customers. We sold out of dough by 2 PM every day for the first week! The platform helped us build excitement and create a community around our restaurant before we even served our first pizza. Absolutely exceeded our expectations.	5	business	approved	t	t	4	2025-08-21 17:21:25.788291	\N	\N	\N
d2204410-d6be-4082-a9d4-68c44148d446	Sarah M.	sarah@example.com	Moonlight Coffee Roasters	Austin, TX	I discovered this amazing coffee shop through NextUpNearMe two weeks before they opened! I got to be one of their first customers and even met the owner. The coffee is incredible and I've been back every day since they opened. I love being part of supporting new local businesses!	5	customer	approved	t	t	1	2025-08-21 17:21:25.788291	\N	\N	\N
dcdd9f52-4bea-42f9-8905-2a3af5924322	Alex Chen	alex@zengarden.com	Zen Garden Spa	Denver, CO	We listed on NextUpNearMe 3 weeks before opening and had 150 people sign up for our newsletter! On opening day, we had a line around the block and booked solid for the first month. We gained 200+ followers before we even opened our doors. Best marketing investment we made!	5	business	approved	t	t	2	2025-08-21 17:21:25.788291	\N	\N	\N
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.users (id, username, password) FROM stdin;
\.


--
-- Name: about_page_stats about_page_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.about_page_stats
    ADD CONSTRAINT about_page_stats_pkey PRIMARY KEY (id);


--
-- Name: admin_accounts admin_accounts_email_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.admin_accounts
    ADD CONSTRAINT admin_accounts_email_unique UNIQUE (email);


--
-- Name: admin_accounts admin_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.admin_accounts
    ADD CONSTRAINT admin_accounts_pkey PRIMARY KEY (id);


--
-- Name: admin_accounts admin_accounts_username_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.admin_accounts
    ADD CONSTRAINT admin_accounts_username_unique UNIQUE (username);


--
-- Name: alert_configs alert_configs_alert_type_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.alert_configs
    ADD CONSTRAINT alert_configs_alert_type_unique UNIQUE (alert_type);


--
-- Name: alert_configs alert_configs_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.alert_configs
    ADD CONSTRAINT alert_configs_pkey PRIMARY KEY (id);


--
-- Name: auth_tokens auth_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_tokens
    ADD CONSTRAINT auth_tokens_pkey PRIMARY KEY (id);


--
-- Name: auth_tokens auth_tokens_token_key; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_tokens
    ADD CONSTRAINT auth_tokens_token_key UNIQUE (token);


--
-- Name: business_accounts business_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.business_accounts
    ADD CONSTRAINT business_accounts_pkey PRIMARY KEY (id);


--
-- Name: businesses businesses_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.businesses
    ADD CONSTRAINT businesses_pkey PRIMARY KEY (id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: category_stats category_stats_category_id_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.category_stats
    ADD CONSTRAINT category_stats_category_id_unique UNIQUE (category_id);


--
-- Name: category_stats category_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.category_stats
    ADD CONSTRAINT category_stats_pkey PRIMARY KEY (id);


--
-- Name: cities cities_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cities
    ADD CONSTRAINT cities_pkey PRIMARY KEY (id);


--
-- Name: city_waitlist city_waitlist_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.city_waitlist
    ADD CONSTRAINT city_waitlist_pkey PRIMARY KEY (id);


--
-- Name: duplicate_flags duplicate_flags_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.duplicate_flags
    ADD CONSTRAINT duplicate_flags_pkey PRIMARY KEY (id);


--
-- Name: email_logs email_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.email_logs
    ADD CONSTRAINT email_logs_pkey PRIMARY KEY (id);


--
-- Name: email_settings email_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.email_settings
    ADD CONSTRAINT email_settings_pkey PRIMARY KEY (id);


--
-- Name: email_templates email_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.email_templates
    ADD CONSTRAINT email_templates_pkey PRIMARY KEY (id);


--
-- Name: email_templates email_templates_template_key_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.email_templates
    ADD CONSTRAINT email_templates_template_key_unique UNIQUE (template_key);


--
-- Name: featured_alerts featured_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.featured_alerts
    ADD CONSTRAINT featured_alerts_pkey PRIMARY KEY (id);


--
-- Name: inbound_emails inbound_emails_message_id_key; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.inbound_emails
    ADD CONSTRAINT inbound_emails_message_id_key UNIQUE (message_id);


--
-- Name: inbound_emails inbound_emails_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.inbound_emails
    ADD CONSTRAINT inbound_emails_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: payment_intents payment_intents_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.payment_intents
    ADD CONSTRAINT payment_intents_pkey PRIMARY KEY (id);


--
-- Name: platform_stats platform_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.platform_stats
    ADD CONSTRAINT platform_stats_pkey PRIMARY KEY (id);


--
-- Name: pricing_config pricing_config_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.pricing_config
    ADD CONSTRAINT pricing_config_pkey PRIMARY KEY (id);


--
-- Name: pricing_config pricing_config_tier_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.pricing_config
    ADD CONSTRAINT pricing_config_tier_unique UNIQUE (tier);


--
-- Name: static_content static_content_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.static_content
    ADD CONSTRAINT static_content_pkey PRIMARY KEY (id);


--
-- Name: status_transitions status_transitions_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.status_transitions
    ADD CONSTRAINT status_transitions_pkey PRIMARY KEY (id);


--
-- Name: submission_rate_limit submission_rate_limit_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.submission_rate_limit
    ADD CONSTRAINT submission_rate_limit_pkey PRIMARY KEY (id);


--
-- Name: testimonials testimonials_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.testimonials
    ADD CONSTRAINT testimonials_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- Name: monthly_digests weekly_digests_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.monthly_digests
    ADD CONSTRAINT weekly_digests_pkey PRIMARY KEY (id);


--
-- Name: auth_tokens auth_tokens_business_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_tokens
    ADD CONSTRAINT auth_tokens_business_id_fkey FOREIGN KEY (business_id) REFERENCES public.businesses(id);


--
-- Name: business_accounts business_accounts_business_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.business_accounts
    ADD CONSTRAINT business_accounts_business_id_fkey FOREIGN KEY (business_id) REFERENCES public.businesses(id);


--
-- Name: payment_intents payment_intents_business_id_businesses_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.payment_intents
    ADD CONSTRAINT payment_intents_business_id_businesses_id_fk FOREIGN KEY (business_id) REFERENCES public.businesses(id);


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO neon_superuser WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON TABLES TO neon_superuser WITH GRANT OPTION;


--
-- PostgreSQL database dump complete
--

