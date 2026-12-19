package com.conceptify.learning

import org.junit.Assert.assertEquals
import org.junit.Test

class AppConfigurationTest {
    @Test
    fun appUsesConceptifyPackageIdentity() {
        assertEquals("com.conceptify.learning", BuildConfig.APPLICATION_ID)
    }
}
