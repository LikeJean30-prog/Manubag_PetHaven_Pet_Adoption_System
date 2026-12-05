package com.pethaven.backend;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.pethaven.backend.entity.Pet;
import com.pethaven.backend.entity.Shelter;
import com.pethaven.backend.entity.User;
import com.pethaven.backend.exception.ExternalServiceException;
import com.pethaven.backend.service.CloudinaryService;
import com.pethaven.backend.service.GeocodingService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

// External systems: Cloudinary (photos) and OpenStreetMap Nominatim (geocoding).
// Nominatim is "down" in tests because test.properties points it at http://localhost:1.
class ExternalIntegrationFailureTest extends ApiTestSupport {

    private static final String CLOUDINARY_DOWN =
            "Photo upload failed because the photo service is not responding. Please try again in a moment.";

    @MockitoBean
    private CloudinaryService cloudinaryService;

    @Test
    void uploadPhoto_cloudinaryDown_returns502WithFriendlyMessageAndSavesNothing() throws Exception {
        when(cloudinaryService.upload(any(), any()))
                .thenThrow(new ExternalServiceException(HttpStatus.BAD_GATEWAY, CLOUDINARY_DOWN));
        Shelter shelter = createVerifiedShelter();
        Pet pet = createAvailablePet(shelter);
        byte[] jpeg = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 0x00, 0x10, 'J', 'F', 'I', 'F'};

        mvc.perform(multipart("/api/pets/{petId}/photos", pet.getPetId())
                        .file(new MockMultipartFile("files", "choco.jpg", "image/jpeg", jpeg))
                        .header("Authorization", bearer(shelter.getUser())))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.message").value(CLOUDINARY_DOWN))
                .andExpect(jsonPath("$.trace").doesNotExist());

        assertThat(petRepository.findById(pet.getPetId())).get()
                .satisfies(p -> assertThat(p.getPhotos()).isEmpty());
    }

    @Test
    void registerShelter_geocodingDown_stillRegistersWithoutMapLocation() throws Exception {
        String body = """
                {"organizationName": "Talisay Rescuers", "organizationType": "RESCUER",
                 "contactFirstName": "Ana", "contactLastName": "Reyes", "email": "talisay.rescue@example.com",
                 "phoneNumber": "09171234567", "address": "Poblacion, Talisay City, Cebu",
                 "description": "Small rescue group", "password": "rescue123", "privacyConsent": true}
                """;

        mvc.perform(post("/api/auth/register/shelter")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());

        User user = userRepository.findByEmail("talisay.rescue@example.com").orElseThrow();
        Shelter saved = shelterRepository.findByUser_UserId(user.getUserId()).orElseThrow();
        assertThat(saved.getLatitude()).isNull();          // fallback: saved, placed on the map later
        assertThat(saved.getLongitude()).isNull();
    }

    @Test
    void geocodingService_unreachableServer_throwsFriendlyExternalServiceException() {
        GeocodingService geocoding = new GeocodingService("http://localhost:1", "PetHaven-test", 500, 500);

        assertThatThrownBy(() -> geocoding.geocode("Lahug, Cebu City"))
                .isInstanceOf(ExternalServiceException.class)
                .hasMessageContaining("We could not check the address right now");
    }
}
