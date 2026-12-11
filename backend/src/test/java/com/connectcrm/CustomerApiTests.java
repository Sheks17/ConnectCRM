package com.connectcrm;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class CustomerApiTests {
    @Autowired
    private MockMvc mockMvc;

    private static final String CUSTOMER = """
            {"firstName":" Ada ","lastName":"Lovelace","email":" ADA@EXAMPLE.COM ",
             "phone":"+1 555 0100","company":"Analytical Engines","status":"LEAD"}
            """;

    @Test
    void createsReadsUpdatesAndDeletesACustomer() throws Exception {
        var result = mockMvc.perform(post("/api/customers").contentType(MediaType.APPLICATION_JSON).content(CUSTOMER))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.firstName").value("Ada"))
                .andExpect(jsonPath("$.email").value("ada@example.com"))
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andReturn();

        String location = result.getResponse().getHeader("Location");
        String createdAt = JsonPath.read(result.getResponse().getContentAsString(), "$.createdAt");

        mockMvc.perform(get(location)).andExpect(status().isOk())
                .andExpect(jsonPath("$.company").value("Analytical Engines"));
        mockMvc.perform(get("/api/customers")).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].email").value("ada@example.com"));

        mockMvc.perform(put(location).contentType(MediaType.APPLICATION_JSON)
                        .content(CUSTOMER.replace("LEAD", "ACTIVE").replace("Analytical Engines", "Computing")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.company").value("Computing"))
                .andExpect(jsonPath("$.createdAt").value(createdAt));

        mockMvc.perform(delete(location)).andExpect(status().isNoContent());
        mockMvc.perform(get(location)).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/customers")).andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void rejectsBlankNamesInvalidEmailAndMissingStatus() throws Exception {
        mockMvc.perform(post("/api/customers").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"firstName":"  ","lastName":"","email":"invalid"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.firstName").exists())
                .andExpect(jsonPath("$.fieldErrors.lastName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.status").exists());
    }

    @Test
    void rejectsDuplicateEmailRegardlessOfCase() throws Exception {
        mockMvc.perform(post("/api/customers").contentType(MediaType.APPLICATION_JSON).content(CUSTOMER))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/customers").contentType(MediaType.APPLICATION_JSON)
                        .content(CUSTOMER.replace(" ADA@EXAMPLE.COM ", "ada@example.com")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.fieldErrors.email").exists());
    }

    @Test
    void rejectsOversizedFieldsAndUnknownStatus() throws Exception {
        mockMvc.perform(post("/api/customers").contentType(MediaType.APPLICATION_JSON)
                        .content(CUSTOMER.replace(" Ada ", "a".repeat(101))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.firstName").exists());
        mockMvc.perform(post("/api/customers").contentType(MediaType.APPLICATION_JSON)
                        .content(CUSTOMER.replace("LEAD", "UNKNOWN")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void missingCustomersReturnNotFoundForReadUpdateAndDelete() throws Exception {
        mockMvc.perform(get("/api/customers/999999")).andExpect(status().isNotFound());
        mockMvc.perform(put("/api/customers/999999").contentType(MediaType.APPLICATION_JSON).content(CUSTOMER))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/customers/999999")).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/customers/not-a-number")).andExpect(status().isBadRequest());
    }

    @Test
    void optionalFieldsCanBeOmitted() throws Exception {
        mockMvc.perform(post("/api/customers").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"firstName":"Grace","lastName":"Hopper","email":"grace@example.com","status":"ACTIVE"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.phone").value(""))
                .andExpect(jsonPath("$.company").value(""));
    }
}
