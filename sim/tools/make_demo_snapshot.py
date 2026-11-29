#!/usr/bin/env python3
"""
Builds a made-up demo home as sim/hass-snapshot.js (no real home data).

The demo matches examples/deep-space-layout.js: two floors, six areas, lights, thermostats,
sensors, a TV, a robot vacuum, three people, weather, public transport, a FRITZ!Box and energy sensors.
Times (forecast, departures, sun) are relative to the moment the script runs.

Usage:  python sim/tools/make_demo_snapshot.py [--out sim/hass-snapshot.js]
"""
import argparse
import datetime as dt
import hashlib
import json
import random

random.seed(42)
NOW = dt.datetime.now(dt.timezone.utc).replace(microsecond=0)

FLOORS = [
    {"floor_id": "ground_floor", "name": "Ground Floor", "level": 0, "icon": "mdi:home-floor-0"},
    {"floor_id": "upper_floor", "name": "Upper Floor", "level": 1, "icon": "mdi:home-floor-1"},
]
AREAS = [
    {"area_id": "living_room", "name": "Living Room", "icon": "mdi:sofa", "floor_id": "ground_floor"},
    {"area_id": "kitchen", "name": "Kitchen", "icon": "mdi:stove", "floor_id": "ground_floor"},
    {"area_id": "hallway", "name": "Hallway", "icon": "mdi:door", "floor_id": "ground_floor"},
    {"area_id": "bedroom", "name": "Bedroom", "icon": "mdi:bed-king", "floor_id": "upper_floor"},
    {"area_id": "kids_room", "name": "Kids Room", "icon": "mdi:teddy-bear", "floor_id": "upper_floor"},
    {"area_id": "bathroom", "name": "Bathroom", "icon": "mdi:shower", "floor_id": "upper_floor"},
]

states, entities, devices = {}, {}, {}


def dev_id(name):
    return hashlib.md5(name.encode()).hexdigest()


def add(eid, state, attrs=None, device=None, area=None, platform="demo", name=None, category=None, hidden=False):
    attrs = dict(attrs or {})
    attrs.setdefault("friendly_name", name or eid.split(".", 1)[1].replace("_", " ").title())
    states[eid] = {"entity_id": eid, "state": str(state), "attributes": attrs, "last_changed": "", "last_updated": ""}
    entities[eid] = {"entity_id": eid, "device_id": device, "area_id": area if not device else None, "name": name,
                     "hidden": hidden, "entity_category": category, "platform": platform}


def device(name, area, manufacturer, model, ents):
    """ents: [(entity_id, state, attrs, entity_name, category)]"""
    did = dev_id(name)
    devices[did] = {"id": did, "name": name, "name_by_user": None, "area_id": area,
                    "manufacturer": manufacturer, "model": model}
    for eid, state, attrs, ename, cat in ents:
        add(eid, state, attrs, device=did, name=ename, category=cat)
    return did


def light(eid, name, area, on, bri=180, color=False):
    attrs = {"supported_color_modes": ["hs", "color_temp"] if color else ["brightness"],
             "color_mode": ("hs" if color else "brightness") if on else None, "brightness": bri if on else None}
    if color:
        attrs.update({"min_color_temp_kelvin": 2700, "max_color_temp_kelvin": 6500,
                      "rgb_color": [255, 170, 90] if on else None})
    device(name, area, "Demo Lights", "Smart bulb", [(eid, "on" if on else "off", attrs, None, None)])


def climate(slug, name, area, cur, target, hum):
    device(name, area, "Demo Heating", "Smart thermostat", [
        (f"climate.{slug}", "heat", {"hvac_modes": ["off", "heat", "auto"], "current_temperature": cur, "temperature": target,
                                     "min_temp": 5, "max_temp": 25, "target_temp_step": 0.5, "supported_features": 385}, None, None),
        (f"sensor.{slug}_temperature", cur, {"device_class": "temperature", "unit_of_measurement": "°C",
                                             "state_class": "measurement"}, "Temperature", None),
        (f"sensor.{slug}_humidity", hum, {"device_class": "humidity", "unit_of_measurement": "%",
                                          "state_class": "measurement"}, "Humidity", None),
        (f"binary_sensor.{slug}_window", "off", {"device_class": "window"}, "Window", None),
        (f"switch.{slug}_child_lock", "off", {}, "Child lock", "config"),
        (f"sensor.{slug}_battery", 87, {"device_class": "battery", "unit_of_measurement": "%"}, "Battery", "diagnostic"),
    ])


# ── Ground floor ──
light("light.living_room_ceiling", "Living Room Ceiling", "living_room", True, 200)
light("light.floor_lamp", "Floor Lamp", "living_room", True, 120, color=True)
light("light.reading_lamp", "Reading Lamp", "living_room", False)
climate("living_room", "Living Room Thermostat", "living_room", 21.4, 21.5, 46)
device("Living Room TV", "living_room", "Demo Electronics", "Smart TV 55\"", [
    ("media_player.living_room_tv", "on", {"device_class": "tv", "source": "HDMI 1", "volume_level": 0.18,
                                           "media_title": "Evening news", "supported_features": 24461}, None, None)])
light("light.kitchen_spots", "Kitchen Spots", "kitchen", False)
light("light.kitchen_counter", "Kitchen Counter", "kitchen", True, 255)
climate("kitchen", "Kitchen Thermostat", "kitchen", 20.8, 20.5, 52)
device("Fridge", "kitchen", "Demo Appliances", "Fridge", [
    ("sensor.fridge_temperature", 4.1, {"device_class": "temperature", "unit_of_measurement": "°C"}, "Temperature", None),
    ("binary_sensor.fridge_door", "off", {"device_class": "door"}, "Door", None)])
light("light.hallway", "Hallway Light", "hallway", False)
device("Front Door", "hallway", "Demo Security", "Door contact", [
    ("binary_sensor.front_door", "off", {"device_class": "door"}, None, None),
    ("sensor.front_door_battery", 64, {"device_class": "battery", "unit_of_measurement": "%"}, "Battery", "diagnostic")])
device("Robot Vacuum", "hallway", "Demo Cleaning", "Robot vacuum S1", [
    ("vacuum.robot_vacuum", "docked", {"battery_level": 100, "fan_speed": "balanced", "supported_features": 14204}, None, None),
    ("sensor.robot_vacuum_battery", 100, {"device_class": "battery", "unit_of_measurement": "%"}, "Battery", None)])

# ── Upper floor ──
light("light.bedroom_ceiling", "Bedroom Ceiling", "bedroom", False)
light("light.bedside_lamp", "Bedside Lamp", "bedroom", True, 60, color=True)
climate("bedroom", "Bedroom Thermostat", "bedroom", 19.2, 19.0, 49)
light("light.kids_room", "Kids Room Light", "kids_room", True, 150, color=True)
climate("kids_room", "Kids Room Thermostat", "kids_room", 20.1, 20.0, 51)
light("light.bathroom_mirror", "Bathroom Mirror", "bathroom", False)
climate("bathroom", "Bathroom Thermostat", "bathroom", 22.6, 23.0, 63)
device("Washing Machine", "bathroom", "Demo Appliances", "Washer W1", [
    ("sensor.washing_machine_status", "Running", {"icon": "mdi:washing-machine"}, "Status", None),
    ("sensor.washing_machine_energy", 0.9, {"device_class": "energy", "unit_of_measurement": "kWh",
                                            "state_class": "total_increasing"}, "Energy", None)])

# ── People ──
for slug, name, home in (("alex", "Alex", "home"), ("sam", "Sam", "not_home"), ("robin", "Robin", "home")):
    add(f"person.{slug}", home, {"device_trackers": [f"device_tracker.{slug}_phone"]}, platform="person", name=name)
    device(f"{name}'s Phone", None, "Demo Phones", "Phone", [
        (f"device_tracker.{slug}_phone", home, {"source_type": "gps"}, None, None),
        (f"sensor.{slug}_phone_battery", random.randint(35, 95), {"device_class": "battery", "unit_of_measurement": "%"},
         "Battery", None)])
add("sensor.wall_panel_battery", 78, {"device_class": "battery", "unit_of_measurement": "%"}, name="Wall Panel Battery")

# ── Sun and weather ──
add("sun.sun", "above_horizon", {"azimuth": 200.0, "elevation": 22.0, "rising": False,
                                 "next_rising": (NOW + dt.timedelta(hours=14)).isoformat(),
                                 "next_setting": (NOW + dt.timedelta(hours=4)).isoformat()}, platform="sun", name="Sun")
add("weather.home", "partlycloudy", {"temperature": 12.4, "humidity": 71, "pressure": 1016, "wind_bearing": 240,
                                     "wind_speed": 14.0, "temperature_unit": "°C", "wind_speed_unit": "km/h",
                                     "pressure_unit": "hPa", "precipitation_unit": "mm", "visibility_unit": "km",
                                     "supported_features": 3}, platform="met", name="Home")
conds = ["partlycloudy", "cloudy", "rainy", "sunny", "sunny", "partlycloudy", "pouring"]
day0 = NOW.replace(hour=0, minute=0, second=0)
daily = [{"datetime": (day0 + dt.timedelta(days=i)).isoformat(), "condition": conds[i], "temperature": 11 + i % 4 * 1.5,
          "templow": 5 + i % 3, "precipitation": [0, 0.4, 6.2, 0, 0, 1.1, 9.0][i], "wind_speed": 10 + i * 2,
          "wind_bearing": 220 + i * 10} for i in range(7)]
hour0 = NOW.replace(minute=0, second=0)
hourly = [{"datetime": (hour0 + dt.timedelta(hours=i)).isoformat(),
           "condition": "partlycloudy" if i < 6 else ("rainy" if i < 10 else "cloudy"),
           "temperature": round(12.4 - abs(i - 3) * 0.4, 1), "precipitation": 0.6 if 6 <= i < 10 else 0,
           "wind_speed": 12 + i % 5} for i in range(24)]

# ── Public transport ──
lines = [("U7", "Central Station", "subway"), ("12", "Old Town", "tram"), ("834", "Airport", "bus"), ("RE5", "Riverside", "train")]
deps = []
for i in range(14):
    line, dest, kind = lines[i % len(lines)]
    mins = -20 + i * 9
    t = (dt.datetime.now() + dt.timedelta(minutes=mins)).strftime("%H:%M")
    deps.append({"line": line, "destination": dest, "transportation_type": kind, "departure_time": t, "planned_time": t,
                 "minutes_until_departure": mins, "delay": 2 if i % 5 == 3 else 0, "is_realtime": i % 3 != 2,
                 "platform": str(1 + i % 3), "notices": ["Construction work"] if i == 6 else []})
add("sensor.demo_station", "%d" % deps[3]["minutes_until_departure"],
    {"station_name": "Demo Street", "departures": deps, "icon": "mdi:train"}, platform="demo", name="Demo Street")

# ── FRITZ!Box ──
P = "fritz_box"
device("FRITZ!Box", None, "AVM", "FRITZ!Box", [
    (f"sensor.{P}_download_throughput", 842.5, {"unit_of_measurement": "kB/s", "state_class": "measurement"}, "Download throughput", None),
    (f"sensor.{P}_upload_throughput", 96.1, {"unit_of_measurement": "kB/s", "state_class": "measurement"}, "Upload throughput", None),
    (f"sensor.{P}_max_connection_download_throughput", 250000, {"unit_of_measurement": "kbit/s"}, "Max download", "diagnostic"),
    (f"sensor.{P}_max_connection_upload_throughput", 40000, {"unit_of_measurement": "kbit/s"}, "Max upload", "diagnostic"),
    (f"sensor.{P}_connection_uptime", (NOW - dt.timedelta(days=6, hours=3)).isoformat(), {"device_class": "timestamp"}, "Connection uptime", "diagnostic"),
    (f"sensor.{P}_last_restart", (NOW - dt.timedelta(days=21)).isoformat(), {"device_class": "timestamp"}, "Last restart", "diagnostic"),
    (f"sensor.{P}_cpu_temperature", 54, {"device_class": "temperature", "unit_of_measurement": "°C"}, "CPU temperature", "diagnostic"),
    (f"binary_sensor.{P}_connection", "on", {"device_class": "connectivity"}, "Connection", "diagnostic"),
    (f"binary_sensor.{P}_link", "on", {"device_class": "plug"}, "Link", "diagnostic"),
    (f"update.{P}_fritz_os", "off", {"installed_version": "8.00", "latest_version": "8.00"}, "FRITZ!OS", "config"),
])

# ── Energy ──
add("sensor.house_energy", 5321.4, {"device_class": "energy", "unit_of_measurement": "kWh", "state_class": "total_increasing"},
    name="House Energy")
add("sensor.dryer_energy", 412.0, {"device_class": "energy", "unit_of_measurement": "kWh", "state_class": "total_increasing"},
    name="Dryer Energy")

# ── Device Discovery ──
add("script.device_scan", "off", {}, platform="script", name="Device scan")
add("input_datetime.device_scan_last", (NOW - dt.timedelta(hours=9)).strftime("%Y-%m-%d %H:%M:%S"),
    {"has_date": True, "has_time": True}, platform="input_datetime", name="Device scan last")

# Device icon positions on the 2D plan (metres), as the Admin Panel saves them (admin.devices.<device_id>.pos)
POSITIONS = {
    "Living Room Ceiling": (3.0, 1.9), "Floor Lamp": (5.4, 4.3), "Reading Lamp": (4.9, 1.2),
    "Living Room Thermostat": (0.6, 2.6), "Living Room TV": (2.7, 0.7),
    "Kitchen Spots": (7.3, 1.7), "Kitchen Counter": (8.6, 1.1), "Kitchen Thermostat": (9.5, 4.4), "Fridge": (9.0, 3.7),
    "Hallway Light": (4.0, 6.5), "Front Door": (4.7, 7.6), "Robot Vacuum": (6.8, 7.3),
    "Bedroom Ceiling": (2.5, 2.9), "Bedside Lamp": (3.7, 0.9), "Bedroom Thermostat": (0.5, 2.5),
    "Kids Room Light": (7.3, 3.0), "Kids Room Thermostat": (9.5, 3.6),
    "Bathroom Mirror": (3.6, 6.8), "Bathroom Thermostat": (2.2, 5.7), "Washing Machine": (5.1, 5.8),
}

CONFIG = {
    "type": "custom:deep-space-dashboard",
    "weather_entity": "weather.home",
    "sun_entity": "sun.sun",
    "location_label": "Springfield",
    "kiosk_users": ["Wall Panel"],
    "persons": [
        {"entity": "person.alex", "name": "Alex", "color": "#6366f1"},
        {"entity": "person.sam", "name": "Sam", "color": "#ec4899"},
        {"entity": "person.robin", "name": "Robin", "color": "#10b981"},
    ],
    "quick_bar": [
        {"entity": "sensor.wall_panel_battery", "name": "Panel", "color": "green"},
        {"entity": "sensor.alex_phone_battery", "name": "Phone", "color": "purple"},
    ],
    # Admin Panel settings of the demo: every card placed (sidebar S1–S5, bottom bar B1–B5)
    "admin": {
        "version": 1,
        "theme": "open-sky",  # the demo and the README screenshots use the Open Sky theme
        "devices": {dev_id(n): {"pos": {"2d": list(p)}} for n, p in POSITIONS.items()},
        "layout": {"S1": "weather", "S2": "transport", "S3": "calendar", "S4": "shopping",
                   "B1": "quick.sensor.wall_panel_battery", "B2": "internet", "B3": "energy",
                   "B4": "lights", "B5": "security"},
    },
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="sim/hass-snapshot.js")
    a = ap.parse_args()
    snap = {
        "taken_at": NOW.isoformat(),
        "config": CONFIG,
        "states": states,
        "entities": entities,
        "devices": devices,
        "floors": {f["floor_id"]: f for f in FLOORS},
        "areas": {x["area_id"]: x for x in AREAS},
        "forecast": {"daily": daily, "hourly": hourly},
    }
    with open(a.out, "w", encoding="utf-8") as fh:
        fh.write("// GENERATED by sim/tools/make_demo_snapshot.py (made-up demo home). Do not edit by hand.\n")
        fh.write("window.DS_SNAPSHOT = ")
        json.dump(snap, fh, ensure_ascii=False, indent=1)
        fh.write(";\n")
    print(f"{a.out}: {len(states)} states, {len(devices)} devices, {len(FLOORS)} floors, {len(AREAS)} areas")


if __name__ == "__main__":
    main()
