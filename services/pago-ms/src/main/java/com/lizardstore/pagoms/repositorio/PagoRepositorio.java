package com.lizardstore.pagoms.repositorio;

import com.lizardstore.pagoms.entidad.Pago;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PagoRepositorio extends JpaRepository<Pago, Long> {
}
