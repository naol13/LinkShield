buildscript {
    configurations.configureEach {
        resolutionStrategy.force("com.google.errorprone:error_prone_annotations:2.28.0")
    }
}

plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "2.2.10" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.2.10" apply false
}
