package com.pethaven.backend;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;

import com.pethaven.backend.entity.AdoptionApplication;
import com.pethaven.backend.entity.ApplicationStatus;
import com.pethaven.backend.entity.HousingType;
import com.pethaven.backend.entity.OrganizationType;
import com.pethaven.backend.entity.Pet;
import com.pethaven.backend.entity.PetSex;
import com.pethaven.backend.entity.PetSize;
import com.pethaven.backend.entity.Role;
import com.pethaven.backend.entity.Shelter;
import com.pethaven.backend.entity.Species;
import com.pethaven.backend.entity.User;
import com.pethaven.backend.entity.VaccinationStatus;
import com.pethaven.backend.entity.VerificationStatus;
import com.pethaven.backend.repository.AdoptionApplicationRepository;
import com.pethaven.backend.repository.PetRepository;
import com.pethaven.backend.repository.ShelterRepository;
import com.pethaven.backend.repository.UserRepository;
import com.pethaven.backend.security.JwtService;
import java.time.Instant;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

// Shared setup for the API tests: in-memory H2 database (test.properties), MockMvc with Spring Security,
// and helpers that create users, shelters, pets and applications. Every test runs in a transaction
// that is rolled back afterwards, so tests never affect each other.
@SpringBootTest
@TestPropertySource(locations = "classpath:test.properties")
@Transactional
public abstract class ApiTestSupport {

    private static final AtomicInteger COUNTER = new AtomicInteger();

    @Autowired protected WebApplicationContext context;
    @Autowired protected UserRepository userRepository;
    @Autowired protected ShelterRepository shelterRepository;
    @Autowired protected PetRepository petRepository;
    @Autowired protected AdoptionApplicationRepository applicationRepository;
    @Autowired protected JwtService jwtService;

    protected MockMvc mvc;

    @BeforeEach
    void setUpMockMvc() {
        mvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(springSecurity())          // run the real JWT filter and role rules
                .build();
    }

    protected User createUser(Role role) {
        User user = new User();
        user.setEmail(role.name().toLowerCase() + COUNTER.incrementAndGet() + "@example.com");
        user.setPasswordHash("$2a$10$abcdefghijklmnopqrstuuJ0vDQx9qA2s3d4f5g6h7j8k9l0zXyWv");   // not used to log in
        user.setFirstName("Test");
        user.setLastName(role.name());
        user.setPhoneNumber("09170000000");
        user.setRole(role);
        return userRepository.save(user);
    }

    protected Shelter createVerifiedShelter() {
        User owner = createUser(Role.SHELTER);
        Shelter shelter = new Shelter();
        shelter.setUser(owner);
        shelter.setOrganizationName("Test Shelter " + owner.getUserId());
        shelter.setOrganizationType(OrganizationType.SHELTER);
        shelter.setAddress("Lahug, Cebu City");
        shelter.setContactNumber("09170000000");
        shelter.setVerificationStatus(VerificationStatus.VERIFIED);
        shelter.setVerifiedAt(Instant.now());
        return shelterRepository.save(shelter);
    }

    protected Pet createAvailablePet(Shelter shelter) {
        Pet pet = new Pet();
        pet.setShelter(shelter);
        pet.setName("Choco");
        pet.setSpecies(Species.DOG);
        pet.setBreed("Aspin");
        pet.setAgeMonths(14);
        pet.setSex(PetSex.MALE);
        pet.setSize(PetSize.MEDIUM);
        pet.setVaccinationStatus(VaccinationStatus.VACCINATED);
        return petRepository.save(pet);
    }

    protected AdoptionApplication createApplication(User adopter, Pet pet) {
        AdoptionApplication application = new AdoptionApplication();
        application.setAdopter(adopter);
        application.setPet(pet);
        application.setReason("We have a big yard and love dogs.");
        application.setHousingType(HousingType.HOUSE);
        application.setHouseholdDetails("2 adults");
        application.setConfirmed(true);
        application.setStatus(ApplicationStatus.SUBMITTED);
        return applicationRepository.save(application);
    }

    protected String bearer(User user) {
        return "Bearer " + jwtService.generateToken(user);
    }

    protected static String applicationJson(Long petId, String reason) {
        String reasonJson = reason == null ? "null" : "\"" + reason + "\"";
        return """
                {"petId": %d, "reason": %s, "housingType": "HOUSE",
                 "householdDetails": "2 adults and 1 child", "otherPets": null,
                 "priorExperience": "Had a dog for 5 years", "confirmed": true}
                """.formatted(petId, reasonJson);
    }
}
