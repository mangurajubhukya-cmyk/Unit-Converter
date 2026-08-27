# Survey Phase Design — Offline-First Land Measurement

**Author:** Manus AI  
**Status:** Approved for Implementation  
**Target:** Android Java/XML (API 21+)

## 1. Objective

Extend the Unit Converter into a field-survey tool. Users can capture field boundaries by walking (GPS) or tapping (Map), calculate area/perimeter in regional land units (Acres, Guntas, Cents), and save surveys locally.

## 2. Approval-Aligned Strategy

- **No API Keys:** Use OpenStreetMap (OSM) tiles via a standard WebView or a provider-independent map adapter. No Google Maps SDK or paid API keys required.
- **Foreground Only:** Location capture is strictly foreground. No background GPS or persistent tracking.
- **Offline-First:** All geometry and unit logic is local. Surveys are stored in a local JSON/file repository.
- **Explicit Consent:** Runtime permission requests for `ACCESS_FINE_LOCATION`.
- **Accuracy Safeguards:** Display GPS accuracy (metres) and reject points with poor accuracy during recording.

## 3. Architecture

### Domain (Pure Java)
- `MeasurementSession`: Manages recording state, points, and canonical metrics.
- `SurveyRepository`: Interface for local persistence.
- `GeometryEngine`: (Existing) Haversine distance and projected area.

### Presentation (Android)
- `SurveyActivity`: New activity for the measurement workflow.
- `MapViewAdapter`: Minimal wrapper for a WebView-based OSM display (Leaflet/OSM).
- `LocationAdapter`: Wrapper for `LocationManager` to provide `GeoPoint` updates.

## 4. User Workflow

1. **Entry:** "Field Survey" button on `MainActivity`.
2. **Setup:** Enter field name and choose measurement method (Walking/Manual).
3. **Capture:**
   - **Walking:** "Add Point" button captures current GPS location.
   - **Manual:** Tap on map to add vertices.
4. **Review:** Real-time perimeter and area display in selected land units.
5. **Save:** Persist to local storage with notes and accuracy metadata.

## 5. Unit Requirements

Canonical storage is always **metres** and **square metres**. Display units include:
- **Area:** Square Metres, Acres, Hectares, Cents, Guntas.
- **Distance:** Metres, Feet, Kilometres.

## 6. Security & Privacy

- No location data leaves the device.
- No external network calls except for OSM tile retrieval.
- Clear "Recording" status in the UI.

## 7. Implementation Plan

1. **Manifest:** Add `INTERNET` and `ACCESS_FINE_LOCATION` permissions.
2. **Domain:** Implement `SurveyRepository` (Local File).
3. **UI:** Create `activity_survey.xml` and `SurveyActivity.java`.
4. **Integration:** Add "Field Survey" entry point to `MainActivity`.
5. **Verification:** JVM tests for repository; manual verification of location/map.
