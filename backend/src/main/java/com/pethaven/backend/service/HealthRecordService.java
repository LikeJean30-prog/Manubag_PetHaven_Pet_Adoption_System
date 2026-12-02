package com.pethaven.backend.service;

import com.pethaven.backend.dto.HealthRecordRequest;
import com.pethaven.backend.dto.PetResponse;
import com.pethaven.backend.entity.HealthRecord;
import com.pethaven.backend.entity.Pet;
import com.pethaven.backend.entity.VerificationStatus;
import com.pethaven.backend.exception.BusinessRuleException;
import com.pethaven.backend.repository.PetRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class HealthRecordService {

    private final PetRepository petRepository;

    public HealthRecordService(PetRepository petRepository) {
        this.petRepository = petRepository;
    }

    @Transactional
    public PetResponse add(Long userId, Long petId, HealthRecordRequest req) {
        Pet pet = findOwnPet(userId, petId);

        if (req.nextDueDate() != null && req.nextDueDate().isBefore(req.dateAdministered())) {
            throw new BusinessRuleException("nextDueDate", "Next due date cannot be before the date administered.");
        }

        pet.getHealthRecords().add(new HealthRecord(
                pet,
                req.recordType(),
                req.title().trim(),
                req.dateAdministered(),
                req.nextDueDate(),
                trimToNull(req.notes())));

        return PetResponse.from(petRepository.saveAndFlush(pet));
    }

    @Transactional
    public PetResponse delete(Long userId, Long petId, Long recordId) {
        Pet pet = findOwnPet(userId, petId);
        HealthRecord record = pet.getHealthRecords().stream()
                .filter(r -> r.getRecordId().equals(recordId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Health record not found."));

        pet.getHealthRecords().remove(record);
        return PetResponse.from(petRepository.saveAndFlush(pet));
    }

    private Pet findOwnPet(Long userId, Long petId) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pet not found."));
        if (!pet.getShelter().getUser().getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only manage your own pet listings.");
        }
        if (pet.getShelter().getVerificationStatus() != VerificationStatus.VERIFIED) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Your shelter must be verified before you can manage pet records.");
        }
        return pet;
    }

    private static String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}