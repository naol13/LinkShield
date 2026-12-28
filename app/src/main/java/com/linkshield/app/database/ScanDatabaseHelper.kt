package com.linkshield.app.database

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import com.linkshield.app.model.ScanHistory
import com.linkshield.app.scanner.DetectedIndicator
import com.linkshield.app.scanner.RiskLevel
import com.linkshield.app.scanner.ScanResult
import org.json.JSONArray
import org.json.JSONObject

class ScanDatabaseHelper(context: Context) :
    SQLiteOpenHelper(context, DATABASE_NAME, null, DATABASE_VERSION) {

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL(
            """
            CREATE TABLE IF NOT EXISTS $TABLE_SCAN_HISTORY (
                $COL_ID INTEGER PRIMARY KEY AUTOINCREMENT,
                $COL_URL TEXT NOT NULL,
                $COL_NORMALIZED_URL TEXT NOT NULL,
                $COL_RISK_SCORE INTEGER NOT NULL,
                $COL_RISK_LEVEL TEXT NOT NULL,
                $COL_DETECTED_INDICATORS TEXT NOT NULL,
                $COL_SCAN_DATE TEXT NOT NULL
            )
            """.trimIndent()
        )
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        // Schema v1 remains fully compatible with LinkShield v2.0.
    }

    fun insertScan(result: ScanResult): Long {
        val values = ContentValues().apply {
            put(COL_URL, result.url)
            put(COL_NORMALIZED_URL, result.normalizedUrl)
            put(COL_RISK_SCORE, result.riskScore)
            put(COL_RISK_LEVEL, result.riskLevel.label)
            put(COL_DETECTED_INDICATORS, serializeIndicators(result.detectedIndicators))
            put(COL_SCAN_DATE, result.scanDate)
        }
        return writableDatabase.insert(TABLE_SCAN_HISTORY, null, values)
    }

    fun getAllScans(): List<ScanHistory> {
        val records = mutableListOf<ScanHistory>()
        val cursor = readableDatabase.query(
            TABLE_SCAN_HISTORY,
            null,
            null,
            null,
            null,
            null,
            "$COL_SCAN_DATE DESC, $COL_ID DESC"
        )
        cursor.use {
            while (it.moveToNext()) {
                records.add(
                    ScanHistory(
                        id = it.getLong(it.getColumnIndexOrThrow(COL_ID)),
                        url = it.getString(it.getColumnIndexOrThrow(COL_URL)),
                        normalizedUrl = it.getString(it.getColumnIndexOrThrow(COL_NORMALIZED_URL)),
                        riskScore = it.getInt(it.getColumnIndexOrThrow(COL_RISK_SCORE)),
                        riskLevel = RiskLevel.fromLabel(
                            it.getString(it.getColumnIndexOrThrow(COL_RISK_LEVEL))
                        ),
                        detectedIndicators = deserializeIndicators(
                            it.getString(it.getColumnIndexOrThrow(COL_DETECTED_INDICATORS))
                        ),
                        scanDate = it.getString(it.getColumnIndexOrThrow(COL_SCAN_DATE))
                    )
                )
            }
        }
        return records
    }

    fun getScanById(id: Long): ScanHistory? {
        val cursor = readableDatabase.query(
            TABLE_SCAN_HISTORY,
            null,
            "$COL_ID = ?",
            arrayOf(id.toString()),
            null,
            null,
            null
        )
        cursor.use {
            if (it.moveToFirst()) {
                return ScanHistory(
                    id = it.getLong(it.getColumnIndexOrThrow(COL_ID)),
                    url = it.getString(it.getColumnIndexOrThrow(COL_URL)),
                    normalizedUrl = it.getString(it.getColumnIndexOrThrow(COL_NORMALIZED_URL)),
                    riskScore = it.getInt(it.getColumnIndexOrThrow(COL_RISK_SCORE)),
                    riskLevel = RiskLevel.fromLabel(
                        it.getString(it.getColumnIndexOrThrow(COL_RISK_LEVEL))
                    ),
                    detectedIndicators = deserializeIndicators(
                        it.getString(it.getColumnIndexOrThrow(COL_DETECTED_INDICATORS))
                    ),
                    scanDate = it.getString(it.getColumnIndexOrThrow(COL_SCAN_DATE))
                )
            }
        }
        return null
    }

    fun deleteScanById(id: Long): Int =
        writableDatabase.delete(TABLE_SCAN_HISTORY, "$COL_ID = ?", arrayOf(id.toString()))

    fun clearAllScans(): Int =
        writableDatabase.delete(TABLE_SCAN_HISTORY, null, null)

    private fun serializeIndicators(list: List<DetectedIndicator>): String {
        val array = JSONArray()
        list.forEach { ind ->
            array.put(
                JSONObject().apply {
                    put("id", ind.id)
                    put("title", ind.title)
                    put("weight", ind.weight)
                    put("matchedDetail", ind.matchedDetail)
                    put("explanation", ind.explanation)
                }
            )
        }
        return array.toString()
    }

    private fun deserializeIndicators(json: String): List<DetectedIndicator> = try {
        val array = JSONArray(json)
        List(array.length()) { index ->
            val obj = array.getJSONObject(index)
            DetectedIndicator(
                id = obj.optString("id"),
                title = obj.optString("title"),
                weight = obj.optInt("weight"),
                matchedDetail = obj.optString("matchedDetail"),
                explanation = obj.optString("explanation")
            )
        }
    } catch (_: Exception) {
        emptyList()
    }

    companion object {
        const val DATABASE_NAME = "linkshield.db"
        const val DATABASE_VERSION = 1

        const val TABLE_SCAN_HISTORY = "scan_history"
        const val COL_ID = "id"
        const val COL_URL = "url"
        const val COL_NORMALIZED_URL = "normalized_url"
        const val COL_RISK_SCORE = "risk_score"
        const val COL_RISK_LEVEL = "risk_level"
        const val COL_DETECTED_INDICATORS = "detected_indicators"
        const val COL_SCAN_DATE = "scan_date"
    }
}
