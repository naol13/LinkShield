package com.linkshield.app.database

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import com.linkshield.app.ui.i18n.ScamCategory

data class CommunityReportItem(
    val id: Long,
    val url: String,
    val hostname: String,
    val category: ScamCategory,
    val riskScore: Int,
    val note: String,
    val reporterName: String,
    val confirmationsCount: Int,
    val confirmedByMe: Boolean,
    val createdAtMs: Long
)

class CommunityReportStore(context: Context) :
    SQLiteOpenHelper(context, DB_NAME, null, DB_VERSION) {

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL(
            """
            CREATE TABLE IF NOT EXISTS $TABLE_REPORTS (
                $COL_ID INTEGER PRIMARY KEY AUTOINCREMENT,
                $COL_URL TEXT NOT NULL,
                $COL_HOSTNAME TEXT NOT NULL,
                $COL_CATEGORY TEXT NOT NULL,
                $COL_RISK_SCORE INTEGER NOT NULL,
                $COL_NOTE TEXT NOT NULL,
                $COL_REPORTER TEXT NOT NULL,
                $COL_CONFIRMATIONS INTEGER NOT NULL DEFAULT 1,
                $COL_CONFIRMED_BY_ME INTEGER NOT NULL DEFAULT 1,
                $COL_CREATED_AT INTEGER NOT NULL
            )
            """.trimIndent()
        )
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) = Unit

    fun getAllReports(): List<CommunityReportItem> {
        val list = mutableListOf<CommunityReportItem>()
        val cursor = readableDatabase.query(
            TABLE_REPORTS,
            null,
            null,
            null,
            null,
            null,
            "$COL_CREATED_AT DESC, $COL_ID DESC"
        )
        cursor.use {
            while (it.moveToNext()) {
                list.add(
                    CommunityReportItem(
                        id = it.getLong(it.getColumnIndexOrThrow(COL_ID)),
                        url = it.getString(it.getColumnIndexOrThrow(COL_URL)),
                        hostname = it.getString(it.getColumnIndexOrThrow(COL_HOSTNAME)),
                        category = ScamCategory.fromKey(
                            it.getString(it.getColumnIndexOrThrow(COL_CATEGORY))
                        ),
                        riskScore = it.getInt(it.getColumnIndexOrThrow(COL_RISK_SCORE)),
                        note = it.getString(it.getColumnIndexOrThrow(COL_NOTE)),
                        reporterName = it.getString(it.getColumnIndexOrThrow(COL_REPORTER)),
                        confirmationsCount = it.getInt(it.getColumnIndexOrThrow(COL_CONFIRMATIONS)),
                        confirmedByMe = it.getInt(it.getColumnIndexOrThrow(COL_CONFIRMED_BY_ME)) == 1,
                        createdAtMs = it.getLong(it.getColumnIndexOrThrow(COL_CREATED_AT))
                    )
                )
            }
        }
        return list
    }

    fun addReport(
        url: String,
        hostname: String,
        category: ScamCategory,
        riskScore: Int,
        note: String,
        reporterName: String = "You"
    ): Long {
        val values = ContentValues().apply {
            put(COL_URL, url.trim())
            put(COL_HOSTNAME, hostname.lowercase())
            put(COL_CATEGORY, category.key)
            put(COL_RISK_SCORE, riskScore)
            put(COL_NOTE, note.trim())
            put(COL_REPORTER, reporterName.trim().ifEmpty { "You" })
            put(COL_CONFIRMATIONS, 1)
            put(COL_CONFIRMED_BY_ME, 1)
            put(COL_CREATED_AT, System.currentTimeMillis())
        }
        return writableDatabase.insert(TABLE_REPORTS, null, values)
    }

    fun toggleConfirm(id: Long) {
        val cursor = readableDatabase.query(
            TABLE_REPORTS,
            arrayOf(COL_CONFIRMATIONS, COL_CONFIRMED_BY_ME),
            "$COL_ID = ?",
            arrayOf(id.toString()),
            null,
            null,
            null
        )
        var currentCount = 0
        var confirmed = false
        var found = false
        cursor.use {
            if (it.moveToFirst()) {
                found = true
                currentCount = it.getInt(0)
                confirmed = it.getInt(1) == 1
            }
        }
        if (!found) return
        val nextConfirmed = !confirmed
        val nextCount = if (nextConfirmed) currentCount + 1 else (currentCount - 1).coerceAtLeast(0)
        val values = ContentValues().apply {
            put(COL_CONFIRMATIONS, nextCount)
            put(COL_CONFIRMED_BY_ME, if (nextConfirmed) 1 else 0)
        }
        writableDatabase.update(TABLE_REPORTS, values, "$COL_ID = ?", arrayOf(id.toString()))
    }

    fun deleteReport(id: Long): Int =
        writableDatabase.delete(TABLE_REPORTS, "$COL_ID = ?", arrayOf(id.toString()))

    companion object {
        private const val DB_NAME = "linkshield_community.db"
        private const val DB_VERSION = 1
        private const val TABLE_REPORTS = "community_reports"
        private const val COL_ID = "id"
        private const val COL_URL = "url"
        private const val COL_HOSTNAME = "hostname"
        private const val COL_CATEGORY = "category"
        private const val COL_RISK_SCORE = "risk_score"
        private const val COL_NOTE = "note"
        private const val COL_REPORTER = "reporter_name"
        private const val COL_CONFIRMATIONS = "confirmations_count"
        private const val COL_CONFIRMED_BY_ME = "confirmed_by_me"
        private const val COL_CREATED_AT = "created_at_ms"
    }
}
