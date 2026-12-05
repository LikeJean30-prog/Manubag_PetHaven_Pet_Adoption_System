package com.pethaven.backend;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.pethaven.backend.entity.AdoptionApplication;
import com.pethaven.backend.entity.ApplicationStatus;
import com.pethaven.backend.entity.Pet;
import com.pethaven.backend.entity.PetStatus;
import com.pethaven.backend.entity.Role;
import com.pethaven.backend.entity.Shelter;
import com.pethaven.backend.entity.User;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

// Core feature: Adoption Application Management (FR-028 to FR-033)
class AdoptionApplicationApiTest extends ApiTestSupport {

    @Test
    void submitApplication_validRequest_returns201() throws Exception {
        User adopter = createUser(Role.ADOPTER);
        Pet pet = createAvailablePet(createVerifiedShelter());

        mvc.perform(post("/api/applications")
                        .header("Authorization", bearer(adopter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applicationJson(pet.getPetId(), "We have a fenced yard and love dogs.")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andExpect(jsonPath("$.petName").value("Choco"));
    }

    @Test
    void submitApplication_missingReason_returns400WithFieldError() throws Exception {
        User adopter = createUser(Role.ADOPTER);
        Pet pet = createAvailablePet(createVerifiedShelter());

        mvc.perform(post("/api/applications")
                        .header("Authorization", bearer(adopter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applicationJson(pet.getPetId(), null)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Please correct the highlighted fields."))
                .andExpect(jsonPath("$.errors.reason").value("Please tell the shelter why you want to adopt."))
                .andExpect(jsonPath("$.trace").doesNotExist());          // no stack trace in the response
    }

    @Test
    void submitApplication_withoutToken_returns401() throws Exception {
        Pet pet = createAvailablePet(createVerifiedShelter());

        mvc.perform(post("/api/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applicationJson(pet.getPetId(), "We love dogs.")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Please log in to continue."));
    }

    @Test
    void submitApplication_asShelterRole_returns403() throws Exception {
        Shelter shelter = createVerifiedShelter();
        Pet pet = createAvailablePet(shelter);

        mvc.perform(post("/api/applications")
                        .header("Authorization", bearer(shelter.getUser()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applicationJson(pet.getPetId(), "Trying to apply as a shelter.")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("You do not have permission to do this."));
    }

    @Test
    void submitApplication_twiceForSamePet_returns409() throws Exception {
        User adopter = createUser(Role.ADOPTER);
        Pet pet = createAvailablePet(createVerifiedShelter());
        createApplication(adopter, pet);

        mvc.perform(post("/api/applications")
                        .header("Authorization", bearer(adopter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applicationJson(pet.getPetId(), "Applying again for the same pet.")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", startsWith("You already applied for Choco")));
    }

    @Test
    void withdrawApplication_ofAnotherAdopter_returns403() throws Exception {
        User owner = createUser(Role.ADOPTER);
        User otherAdopter = createUser(Role.ADOPTER);
        AdoptionApplication application = createApplication(owner, createAvailablePet(createVerifiedShelter()));

        mvc.perform(patch("/api/applications/{id}/withdraw", application.getApplicationId())
                        .header("Authorization", bearer(otherAdopter)))
                .andExpect(status().isForbidden());

        assertThat(applicationRepository.findById(application.getApplicationId()))
                .get().extracting(AdoptionApplication::getStatus).isEqualTo(ApplicationStatus.SUBMITTED);
    }

    @Test
    void decideApplication_ofAnotherShelter_returns403() throws Exception {
        Shelter ownerShelter = createVerifiedShelter();
        Shelter otherShelter = createVerifiedShelter();
        AdoptionApplication application = createApplication(createUser(Role.ADOPTER), createAvailablePet(ownerShelter));

        mvc.perform(patch("/api/applications/{id}/decision", application.getApplicationId())
                        .header("Authorization", bearer(otherShelter.getUser()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\": \"APPROVED\", \"remarks\": \"Not my pet\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("You can only review applications for your own pets."));
    }

    @Test
    void approveApplication_rejectsOtherPendingApplicationsForSamePet() throws Exception {
        Shelter shelter = createVerifiedShelter();
        Pet pet = createAvailablePet(shelter);
        AdoptionApplication chosen = createApplication(createUser(Role.ADOPTER), pet);
        AdoptionApplication other = createApplication(createUser(Role.ADOPTER), pet);

        mvc.perform(patch("/api/applications/{id}/decision", chosen.getApplicationId())
                        .header("Authorization", bearer(shelter.getUser()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\": \"APPROVED\", \"remarks\": \"Welcome to the family!\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        assertThat(applicationRepository.findById(other.getApplicationId()))
                .get().extracting(AdoptionApplication::getStatus).isEqualTo(ApplicationStatus.REJECTED);  // FR-032
        assertThat(petRepository.findById(pet.getPetId()))
                .get().extracting(Pet::getStatus).isEqualTo(PetStatus.ADOPTED);
    }

    @Test
    void myApplications_returnsOnlyTheLoggedInAdoptersRecords() throws Exception {
        Pet pet = createAvailablePet(createVerifiedShelter());
        User adopter = createUser(Role.ADOPTER);
        createApplication(adopter, pet);
        createApplication(createUser(Role.ADOPTER), pet);            // someone else's application

        mvc.perform(get("/api/applications/mine").header("Authorization", bearer(adopter)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].adopterEmail").value(adopter.getEmail()));
    }

    @Test
    void shelterApplications_arePaginatedAndPageSizeIsCapped() throws Exception {
        Shelter shelter = createVerifiedShelter();
        Pet pet = createAvailablePet(shelter);
        for (int i = 0; i < 3; i++) {
            createApplication(createUser(Role.ADOPTER), pet);
        }

        mvc.perform(get("/api/shelter/applications").param("page", "0").param("size", "2")
                        .header("Authorization", bearer(shelter.getUser())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items", hasSize(2)))
                .andExpect(jsonPath("$.totalItems").value(3))
                .andExpect(jsonPath("$.totalPages").value(2));

        mvc.perform(get("/api/shelter/applications").param("size", "5000")      // cannot ask for unlimited rows
                        .header("Authorization", bearer(shelter.getUser())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pageSize").value(100));
    }

    @Test
    void unknownApiPath_returns404JsonWithoutInternalDetails() throws Exception {
        mvc.perform(get("/api/does-not-exist").header("Authorization", bearer(createUser(Role.ADOPTER))))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("The requested resource was not found."))
                .andExpect(jsonPath("$.trace").doesNotExist());
    }
}
