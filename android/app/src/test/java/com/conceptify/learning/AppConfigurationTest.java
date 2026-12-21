package com.conceptify.learning;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public final class AppConfigurationTest {
    @Test
    public void appUsesConceptifyPackageIdentity() {
        assertEquals("com.conceptify.learning", BuildConfig.APPLICATION_ID);
    }
}
